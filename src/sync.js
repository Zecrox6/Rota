// Synchronisation entre appareils par un gist secret du compte GitHub de l'utilisateur.
// Chaque appareil garde la dernière version commune (« base »). La comparer aux deux côtés
// permet de savoir qui a ajouté, modifié ou supprimé quoi, sans date ni serveur dédié.
const API = "https://api.github.com";
const FILE = "rota-sync.json";
export const TOKEN_URL = "https://github.com/settings/tokens/new?scopes=gist&description=Rota";

function stable(v) {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v).sort()) if (v[k] !== undefined && v[k] !== null) out[k] = stable(v[k]);
    return out;
  }
  return v;
}
export const same = (a, b) => JSON.stringify(stable(a)) === JSON.stringify(stable(b));

function mergeOrder(base, local, remote) {
  const b = base.map((x) => x.id);
  const l = local.map((x) => x.id);
  const r = remote.map((x) => x.id);
  const inAll = (id) => b.includes(id) && l.includes(id);
  const localMoved = base.length > 0 && b.filter(inAll).join() !== l.filter(inAll).join();
  const [first, second] = localMoved ? [l, r] : [r, l];
  const order = [...first];
  second.forEach((id, i) => {
    if (order.includes(id)) return;
    const before = second.slice(0, i).reverse().find((x) => order.includes(x));
    order.splice(before === undefined ? (i === 0 ? 0 : order.length) : order.indexOf(before) + 1, 0, id);
  });
  return order;
}

function mergeItem(base, local, remote, nested) {
  const out = {};
  for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    if (nested && nested.field === k) {
      out[k] = mergeLists((base && base[k]) || [], local[k] || [], remote[k] || [], nested.keyOf);
    } else if (!base) {
      out[k] = remote[k] === undefined || remote[k] === null ? local[k] : remote[k];
    } else {
      out[k] = same(local[k], base[k]) ? remote[k] : local[k];
    }
  }
  return out;
}

export function mergeLists(base, localIn, remote, keyOf, nested) {
  const map = (list) => new Map(list.map((x) => [x.id, x]));
  const B = map(base);
  const R = map(remote);
  // Un même élément ajouté séparément sur deux appareils ne doit apparaître qu'une fois
  const localIds = new Set(localIn.map((x) => x.id));
  const free = new Map();
  for (const r of remote) if (!localIds.has(r.id) && !B.has(r.id) && !free.has(keyOf(r))) free.set(keyOf(r), r.id);
  const local = localIn.map((x) => {
    if (B.has(x.id) || R.has(x.id)) return x;
    const id = free.get(keyOf(x));
    if (!id) return x;
    free.delete(keyOf(x));
    return { ...x, id };
  });
  const L = map(local);
  const out = [];
  for (const id of mergeOrder(base, local, remote)) {
    const b = B.get(id);
    const l = L.get(id);
    const r = R.get(id);
    if (l && r) out.push(same(l, r) || (b && same(r, b)) ? l : b && same(l, b) ? r : mergeItem(b, l, r, nested));
    else {
      // Présent d'un seul côté : nouveau, ou supprimé de l'autre côté. Une modification l'emporte sur une suppression.
      const only = l || r;
      if (!b || !same(only, b)) out.push(only);
    }
  }
  return out;
}

export function createMerger(collectionKey) {
  const name = (x) => String(x.name).trim().toLowerCase();
  return (base, local, remote) => ({
    licences: mergeLists(base.licences, local.licences, remote.licences, name, { field: "games", keyOf: (g) => `${g.category}|${name(g)}` }),
    collection: mergeLists(base.collection, local.collection, remote.collection, collectionKey),
  });
}

const EMPTY = { licences: [], collection: [] };

class SyncError extends Error {
  constructor(kind) {
    super(kind);
    this.kind = kind;
  }
}

async function call(token, path, options = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      ...options,
      cache: "no-store",
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, ...(options.body ? { "Content-Type": "application/json" } : {}) },
    });
  } catch (e) {
    throw new SyncError("offline");
  }
  if (res.status === 401) throw new SyncError("auth");
  if (res.status === 404) throw new SyncError("missing");
  if (res.status === 403) throw new SyncError(res.headers.get("x-ratelimit-remaining") === "0" ? "server" : "auth");
  if (!res.ok) throw new SyncError("server");
  return res.json();
}

async function readGist(gist) {
  const f = gist.files && gist.files[FILE];
  if (!f) throw new SyncError("missing");
  let text = f.content;
  if (f.truncated) {
    try {
      text = await (await fetch(f.raw_url, { cache: "no-store" })).text();
    } catch (e) {
      throw new SyncError("offline");
    }
  }
  try {
    const d = JSON.parse(text);
    if (Array.isArray(d.licences) && Array.isArray(d.collection)) return d;
  } catch (e) {}
  throw new SyncError("server"); // fichier illisible : on n'écrase rien
}

const versionOf = (gist, i = 0) => gist.history && gist.history[i] && gist.history[i].version;
const body = (data) => JSON.stringify({ description: "Synchronisation Rota", files: { [FILE]: { content: JSON.stringify(data) } } });

const mark = (gist) => ({ version: versionOf(gist), at: gist.history && gist.history[0] && gist.history[0].committed_at });

// GitHub peut renvoyer un court instant une version plus ancienne que celle qu'on vient d'écrire
function isStale(gist, state) {
  const now = mark(gist);
  if (!state.version || !now.version || gist.history.some((h) => h.version === state.version)) return false;
  return now.at <= state.at;
}

// state = { gistId, base, version, at } ; getLocal/applyLocal lisent et écrivent les données de l'app
export async function syncOnce({ token, state, merge, getLocal, applyLocal }) {
  let { gistId, base } = state;
  let gist = null;
  if (gistId) {
    try {
      gist = await call(token, `/gists/${gistId}`);
    } catch (e) {
      if (e.kind !== "missing") throw e;
      gistId = null;
      base = null;
    }
    if (gist && isStale(gist, state)) throw new SyncError("stale");
  }
  if (!gistId) {
    const list = await call(token, "/gists?per_page=100");
    const found = list.filter((g) => g.files && g.files[FILE]).sort((a, b) => (a.created_at < b.created_at ? -1 : 1))[0];
    if (!found) {
      const data = getLocal();
      const made = await call(token, "/gists", { method: "POST", body: JSON.stringify({ ...JSON.parse(body(data)), public: false }) });
      return { gistId: made.id, base: data, ...mark(made) };
    }
    gistId = found.id;
    base = null;
    gist = await call(token, `/gists/${gistId}`);
  }

  let remote = await readGist(gist);
  let seen = versionOf(gist);
  const common = base || EMPTY;
  let cloud = remote; // ce que contient le gist en ce moment
  let last = mark(gist);
  for (let i = 0; i < 4; i++) {
    const local = getLocal();
    const next = merge(common, local, remote);
    if (!same(next, local)) applyLocal(next);
    if (same(next, cloud)) return { gistId, base: next, ...last };
    const saved = await call(token, `/gists/${gistId}`, { method: "PATCH", body: body(next) });
    cloud = next;
    last = mark(saved);
    const parent = versionOf(saved, 1);
    if (!parent || !seen || parent === seen) return { gistId, base: next, ...last };
    // L'autre appareil a écrit entre notre lecture et notre écriture : on récupère sa version
    remote = await readGist(await call(token, `/gists/${gistId}/${parent}`));
    // Notre écriture n'avait pas la sienne : la base reste la dernière version vue par les deux
    seen = last.version;
  }
  throw new SyncError("server");
}
