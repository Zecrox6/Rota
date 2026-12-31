// Collection, Progression, Journal et listes parlent des mêmes jeux : un changement fait à un endroit passe partout ici.
// world = { licences, collection, lists, journal }. Rien n'est modifié sur place : chaque fonction rend un nouveau world.
import { fullName, linkAll, statusOfParts } from "./links.js";
import { keyOf, withEntries, withoutRecent, yearOf } from "./journal.js";

const isGame = (g) => !/^(book|lecture|roman|manga|movie|visionnage|film|serie|anime)/i.test(g.category || "");
const some = (c) => !!c && c !== "none" && c !== "?";
const LIVE = ["playing", "paused", "done", "dropped"]; // quand deux copies ne sont pas d'accord, la première trouvée ici gagne

// Qui est qui : les copies d'un même jeu, son jumeau dans une licence, les jeux d'une compilation
export function mapOf(world, linked = linkAll(world.licences, world.collection, isGame).linked) {
  const games = new Map();
  const add = (m, k, v) => m.set(k, [...(m.get(k) || []), v]);
  const gamesByKey = new Map();
  world.licences.forEach((f) =>
    f.games.forEach((g) => {
      if (!isGame(g)) return;
      const key = keyOf(fullName(f.name, g.name));
      games.set(g.id, { f, g, key });
      add(gamesByKey, key, g.id);
    })
  );
  const own = new Map();
  const ownByKey = new Map();
  const ownByGame = new Map();
  world.collection.forEach((c) => {
    const parts = (linked.get(c.id) || []).map((x) => x.gid).filter((id) => games.has(id));
    // Le même jeu rangé dans deux licences n'est pas une compilation
    const pack = new Set(parts.map((id) => games.get(id).key)).size > 1;
    const key = keyOf(c.name);
    own.set(c.id, { c, key, parts, pack });
    add(ownByKey, key, c.id);
    if (!pack) parts.forEach((id) => add(ownByGame, id, c.id));
  });
  return { games, gamesByKey, own, ownByKey, ownByGame };
}

// Tout ce qui est le même jeu que seed = { own } (collection), { game } (licence) ou { name }
export function familyOf(map, seed) {
  const found = { own: new Set(), games: new Set(), keys: new Set() };
  const todo = [seed.own ? ["own", seed.own] : seed.game ? ["games", seed.game] : ["keys", keyOf(seed.name)]];
  while (todo.length) {
    const [kind, id] = todo.pop();
    if (found[kind].has(id)) continue;
    if (kind === "own") {
      const x = map.own.get(id);
      if (!x) continue;
      found.own.add(id);
      todo.push(["keys", x.key]);
      if (!x.pack) x.parts.forEach((p) => todo.push(["games", p]));
    } else if (kind === "games") {
      const x = map.games.get(id);
      if (!x) continue;
      found.games.add(id);
      todo.push(["keys", x.key]);
      (map.ownByGame.get(id) || []).forEach((c) => todo.push(["own", c]));
    } else {
      found.keys.add(id);
      (map.ownByKey.get(id) || []).forEach((c) => todo.push(["own", c]));
      (map.gamesByKey.get(id) || []).forEach((g) => todo.push(["games", g]));
    }
  }
  return found;
}

const ownStatus = (map, id) => {
  const x = map.own.get(id);
  if (x.parts.length) return statusOfParts(x.parts.map((p) => map.games.get(p).g.status || "todo"));
  return x.c.status || "todo";
};
const itemsOf = (world, keys) => world.lists.flatMap((l) => l.items.filter((x) => keys.has(keyOf(x.name))));
const inJournal = (world, keys) => world.journal.some((e) => keys.has(keyOf(e.name)));

// Vrai si quelqu'un a déjà dit où en est ce jeu : « À faire » choisi exprès passe avant une vieille ligne du Journal
const isTold = (world, map, fam) => fam.games.size > 0 || [...fam.own].some((id) => map.own.get(id).c.status) || itemsOf(world, fam.keys).some((x) => x.status);

function statusOfFamily(world, map, fam) {
  const all = [...[...fam.games].map((id) => map.games.get(id).g.status || "todo"), ...[...fam.own].map((id) => ownStatus(map, id)), ...(fam.games.size || fam.own.size ? [] : itemsOf(world, fam.keys).map((x) => x.status || "todo"))];
  return LIVE.find((s) => all.includes(s)) || "todo";
}

// L'avancement d'un jeu dont on n'a que le nom (liste, ajout). undefined : on ne le connaît nulle part
export function statusOfName(world, map, name, skip) {
  const fam = familyOf(map, { name });
  if (skip) fam.own = new Set([...fam.own].filter((id) => !skip.has(id)));
  const known = fam.games.size || fam.own.size || itemsOf(world, fam.keys).length;
  const status = known ? statusOfFamily(world, map, fam) : "todo";
  return status !== "todo" || isTold(world, map, fam) ? status : inJournal(world, fam.keys) ? "done" : known ? "todo" : undefined;
}

// Ce que marquer une compilation change pour chacun de ses jeux
function partsFor(status, games) {
  const open = games.filter((g) => g.status !== "done");
  if (status === "done" || status === "todo") return games.map((g) => [g.id, status]);
  if (status === "dropped") return (open.length ? open : games).map((g) => [g.id, status]);
  const live = games.filter((g) => g.status === "playing");
  if (status === "playing") return live.length ? [] : [[((open.find((g) => g.status === "paused") || open[0] || games[0]).id), status]];
  return (live.length ? live : open.slice(0, 1)).map((g) => [g.id, status]);
}

// changes : [[seed, status]]. mark(g, status) : comment une licence note un avancement. Rend aussi `moves`, pour les messages
export function setStatuses(world, changes, { linked, mark = (g, status) => ({ ...g, status }), coverOf = () => undefined, log = true, now = Date.now() } = {}) {
  const map = mapOf(world, linked);
  const games = new Map();
  const own = new Map();
  const names = new Map(); // clé -> avancement, pour les listes
  const moves = [];
  let journal = world.journal;
  const apply = (seed, status, quiet) => {
    // Un livre ou un film d'une licence : il n'existe que là
    if (seed.game && !map.games.has(seed.game)) return void games.set(seed.game, status);
    const fam = familyOf(map, seed);
    const packs = [...fam.own].map((id) => map.own.get(id)).filter((x) => x.pack);
    const was = statusOfFamily(world, map, fam);
    fam.games.forEach((id) => games.set(id, status));
    fam.own.forEach((id) => own.set(id, status));
    fam.keys.forEach((k) => names.set(k, status));
    packs.forEach((x) => partsFor(status, x.parts.map((id) => map.games.get(id).g)).forEach(([id, st]) => !games.has(id) && apply({ game: id }, st, true)));
    if (quiet || was === status) return;
    const l = [...fam.games].map((id) => map.games.get(id))[0];
    // Plusieurs copies : celle de la console demandée, puis une qu'on possède, puis la première
    const asked = seed.console || (l && l.g.platform);
    const rank = (c) => (asked && c.console === asked ? 0 : 1000) + (c.want ? 500 : 0) + world.collection.indexOf(c) / 1000;
    // Ce qu'on écrit au Journal : le nom et la console de la copie qu'on a, sinon ceux de la licence ou de la liste
    const c = (seed.own && map.own.get(seed.own).c) || [...fam.own].map((id) => map.own.get(id).c).sort((a, b) => rank(a) - rank(b))[0];
    const item = itemsOf(world, fam.keys)[0] || {};
    const pic = [c && c.cover, l && coverOf(l.f, l.g), item.cover].find(some);
    const entry = c ? { name: c.name, console: c.console } : l ? { name: fullName(l.f.name, l.g.name), console: l.g.platform || undefined } : { name: seed.name, console: item.console };
    moves.push({ status, was, ...entry, cover: pic });
    if (!log) return;
    const year = new Date(now).getFullYear();
    if (status === "done") {
      if (!journal.some((e) => yearOf(e) === year && fam.keys.has(keyOf(e.name)))) journal = withEntries(journal, [{ ...entry, cover: pic && !pic.startsWith("data:") ? pic : undefined, auto: true }], year, now);
    } else if (was === "done") fam.keys.forEach((k) => (journal = withoutRecent(journal, k, now)));
  };
  changes.forEach(([seed, status]) => apply(seed, status));
  // Une compilation garde en mémoire ce que disent ses jeux
  map.own.forEach((x, id) => x.pack && x.parts.some((p) => games.has(p)) && own.set(id, statusOfParts(x.parts.map((p) => games.get(p) || map.games.get(p).g.status || "todo"))));
  const licences = keep(world.licences, (f) => {
    const list = keep(f.games, (g) => (games.has(g.id) && (g.status || "todo") !== games.get(g.id) ? mark(g, games.get(g.id)) : g));
    return list === f.games ? f : { ...f, games: list };
  });
  const collection = keep(world.collection, (c) => (own.has(c.id) && (c.status || "todo") !== own.get(c.id) ? { ...c, status: own.get(c.id) } : c));
  const lists = keep(world.lists, (l) => {
    const items = keep(l.items, (x) => (names.has(keyOf(x.name)) && (x.status || "todo") !== names.get(keyOf(x.name)) ? { ...x, status: names.get(keyOf(x.name)) } : x));
    return items === l.items ? l : { ...l, items };
  });
  return { world: { licences, collection, lists, journal }, moves };
}
// Comme map, mais rend la même liste si rien n'a changé : pas d'enregistrement ni de redessin pour rien
function keep(list, f) {
  const next = list.map(f);
  return next.some((x, i) => x !== list[i]) ? next : list;
}

// Remet d'accord ce qui ne l'est pas. only : seulement ces jeux de la collection (ceux qu'on vient d'ajouter)
export function settle(world, options = {}, only) {
  let out = world;
  const map = mapOf(world, options.linked);
  const seen = new Set();
  const changes = [];
  const fix = (seed) => {
    const fam = familyOf(map, seed);
    const id = [...fam.keys].sort().join("|");
    if (seen.has(id)) return;
    seen.add(id);
    const packs = [...fam.own].map((x) => map.own.get(x)).filter((x) => x.pack);
    // Compilation marquée à la main avant que ses jeux ne la suivent
    const byHand = (only ? [] : packs).map((x) => (ownStatus(map, x.c.id) === "todo" && x.c.status) || "todo").find((s) => s !== "todo");
    let status = byHand || statusOfFamily(world, map, fam);
    if (status === "todo" && inJournal(world, fam.keys) && !(only && isTold(world, map, fam))) status = "done";
    const off =
      [...fam.games].some((x) => (map.games.get(x).g.status || "todo") !== status) ||
      [...fam.own].some((x) => ownStatus(map, x) !== status) ||
      (status === "done" && !fam.games.size && !fam.own.size && itemsOf(world, fam.keys).some((x) => x.status !== "done"));
    if (off) changes.push([seed, status]);
  };
  if (only) only.forEach((id) => map.own.has(id) && fix({ own: id }));
  else {
    world.collection.forEach((c) => fix({ own: c.id }));
    map.games.forEach((_, id) => fix({ game: id }));
    world.lists.forEach((l) => l.items.forEach((x) => fix({ name: x.name })));
  }
  if (changes.length) out = setStatuses(world, changes, { ...options, log: false }).world;
  return { world: out, fixed: changes.length };
}

// Un jeu de la collection change de nom, de console ou de jaquette : ses copies, le Journal et les listes suivent.
// Rend aussi les jeux de licence dont la jaquette choisie à part n'a plus lieu d'être
export function editGame(world, id, { name, console: cons, cover }, { linked, placesOf } = {}) {
  const map = mapOf(world, linked);
  const old = map.own.get(id).c;
  const key = keyOf(old.name);
  const fam = familyOf(map, { own: id });
  const moved = cons !== old.console;
  const repaint = cover !== old.cover;
  const light = some(cover) && !cover.startsWith("data:") ? cover : undefined;
  // La console suit si c'était la même, si elle manquait, ou si elle était floue (« PS4/PS5 »)
  const follows = (x) => moved && (!x || x === old.console || (placesOf && x.includes("/") && placesOf(x).some((p) => placesOf(cons).includes(p))));
  const twin = (x) => {
    if (keyOf(x.name) !== key) return x;
    const next = { ...x, name };
    if (follows(x.console)) next.console = cons;
    if (repaint) next.cover = light;
    return next.name === x.name && next.console === x.console && next.cover === x.cover ? x : next;
  };
  const collection = keep(world.collection, (c) => (c.id === id ? { ...c, name, console: cons, cover } : keyOf(c.name) === key && (c.name !== name || repaint) ? { ...c, name, ...(repaint ? { cover } : {}) } : c));
  const lists = keep(world.lists, (l) => {
    const items = keep(l.items, twin);
    return items === l.items ? l : { ...l, items };
  });
  // Dans le Journal, le nom fait partie de l'identité de l'entrée
  const seen = new Set();
  let journal = keep(world.journal, (e) => {
    const next = twin(e);
    return next === e ? e : { ...next, id: `${keyOf(name)}|${yearOf(e)}` };
  });
  if (journal !== world.journal) journal = journal.filter((e) => !seen.has(e.id) && seen.add(e.id));
  return { world: { ...world, collection, lists, journal }, games: repaint ? [...fam.games] : [] };
}
