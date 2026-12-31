// Jaquettes des jeux. La collection ne garde qu'une référence courte (« wiki:Titre de la page ») ;
// l'image vient de Wikipédia et reste ensuite sur l'appareil pour marcher hors connexion.
import { useEffect, useState, useSyncExternalStore } from "react";

const WIKI = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1";
const API = `${WIKI}&prop=pageimages&pilicense=any&piprop=thumbnail&pithumbsize=330&pilimit=50`;
const HD_API = `${WIKI}&prop=pageimages|pageprops&ppprop=wikibase_item&pilicense=any&piprop=thumbnail&pithumbsize=600&pilimit=50`;
const urls = new Map(); // référence -> adresse affichable
const watchers = new Set();

// Boîtes DS et 3DS : « box:3ds|Nom du jeu|wiki:Titre ». Le scan de la vraie boîte s'il existe, sinon l'image de Wikipédia
const isBox = (ref) => String(ref).startsWith("box:");
const plainOf = (ref) => (isBox(ref) ? ref.slice(ref.lastIndexOf("|") + 1) : ref);
export function boxCover(cover, console, name) {
  const m = /^(3?ds)\b/i.exec(console || "");
  if (!m || (cover && cover !== "?" && !cover.startsWith("wiki:"))) return cover; // sans jaquette, ou une image choisie : on n'y touche pas
  return `box:${m[1].toLowerCase()}|${String(name).replace(/\|/g, " ")}|${cover && cover !== "?" ? cover : ""}`;
}

function publish(ref, url) {
  urls.set(ref, url);
  watchers.forEach((f) => f());
}

export function useCover(ref) {
  return useSyncExternalStore(
    (f) => {
      watchers.add(f);
      return () => watchers.delete(f);
    },
    () => coverUrl(ref)
  );
}

export const coverUrl = (ref) => (!ref || ref === "none" ? null : ref.startsWith("data:") ? ref : urls.get(ref) || (isBox(ref) && urls.get(plainOf(ref))) || null);

// --- Images gardées sur l'appareil ---
let dbPromise = null;
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open("rota-covers", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("img");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        setTimeout(() => resolve(null), 4000); // stockage qui ne répond pas : on s'en passe
      } catch (e) {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

// Le stockage peut être bloqué ou plein : les jaquettes doivent s'afficher quand même
async function eachCached(refs, found) {
  const d = await db();
  if (!d || !refs.length) return;
  await new Promise((resolve) => {
    setTimeout(resolve, 6000);
    try {
      const tx = d.transaction("img");
      tx.oncomplete = tx.onerror = tx.onabort = resolve;
      const box = tx.objectStore("img");
      for (const ref of refs) {
        const req = box.get(ref);
        req.onsuccess = () => req.result && req.result.size && found(ref, req.result);
      }
    } catch (e) {
      resolve();
    }
  });
}

async function keep(ref, blob) {
  const d = await db();
  if (!d) return;
  try {
    const box = d.transaction("img", "readwrite").objectStore("img");
    if (blob) box.put(blob, ref);
    else box.delete(ref);
  } catch (e) {}
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Wikipédia limite le nombre de demandes à la fois : quand il dit stop, tout le monde attend puis reprend
let pauseUntil = 0;
async function get(url) {
  for (let turn = 0; ; turn++) {
    while (pauseUntil > Date.now()) await wait(pauseUntil - Date.now());
    let res = null;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
    } catch (e) {
      // Un « trop de demandes » sur une image arrive souvent sous cette forme, sans code lisible
      if (navigator.onLine === false) throw e;
    }
    if (res && res.ok) return res;
    if (res && res.status !== 429 && res.status < 500) throw new Error(`refus ${res.status}`);
    if (turn >= 3) throw new Error("wikipedia");
    const asked = res ? Number(res.headers.get("retry-after")) * 1000 : 0;
    pauseUntil = Math.max(pauseUntil, Date.now() + Math.min(30000, asked || 1500 * 2 ** turn));
  }
}

async function pages(params, api = API) {
  const data = await (await get(api + params)).json();
  if (data.error) throw new Error(data.error.code);
  return data.query || {};
}

async function download(ref, src) {
  const blob = await (await get(src)).blob();
  if (!/^image\//.test(blob.type)) throw new Error("pas une image");
  keep(ref, blob);
  publish(ref, URL.createObjectURL(blob));
}

// Image illisible à l'affichage : on l'oublie et on la redemande, deux fois au plus
const broken = new Map();
export function coverBroken(asked) {
  const ref = urls.has(asked) ? asked : plainOf(asked || "");
  if (!ref || !urls.has(ref)) return;
  // L'image HD ne passe pas : on revient à l'image de base
  if (hasHd(ref)) {
    markHd(ref, today());
    keep(`hd:${ref}`, null);
    urls.delete(ref);
    watchers.forEach((f) => f());
    loadCovers([ref]);
    return;
  }
  const n = (broken.get(ref) || 0) + 1;
  broken.set(ref, n);
  urls.delete(ref);
  keep(ref, null);
  failed.add(ref);
  watchers.forEach((f) => f());
  if (n < 3) setTimeout(() => loadCovers([ref]), 8000 * n);
}

// Vrai si on sait que cette jaquette ne s'affiche pas (et pas juste qu'elle charge encore)
export const coverFailed = (ref) => !!ref && !coverUrl(ref) && (noImage.has(plainOf(ref)) || failed.has(plainOf(ref)));

// Images livrées avec un fichier importé : affichées tout de suite, sans passer par Wikipédia
export function addCovers(images) {
  const added = new Set();
  for (const [ref, data] of Object.entries(images && typeof images === "object" ? images : {})) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(data));
    if (!m || !ref.startsWith("wiki:") || urls.has(ref)) continue;
    try {
      const blob = new Blob([Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))], { type: m[1] });
      keep(ref, blob);
      failed.delete(ref);
      urls.set(ref, URL.createObjectURL(blob));
      added.add(ref);
    } catch (e) {}
  }
  if (added.size) watchers.forEach((f) => f());
  return added;
}

// --- Avancement, affiché sous le titre de la collection ---
let progress = null; // { done, total } pendant un chargement
let searching = null; // pareil, pendant la recherche des jeux sans jaquette
const setProgress = (p) => {
  progress = p;
  watchers.forEach((f) => f());
};
export const setSearching = (p) => {
  searching = p;
  watchers.forEach((f) => f());
};
export function useCoverProgress() {
  return useSyncExternalStore(
    (f) => {
      watchers.add(f);
      return () => watchers.delete(f);
    },
    () => progress || searching
  );
}

const failed = new Set(); // téléchargements ratés, à retenter
const noImage = new Set(); // pages sans image : inutile de redemander avant la prochaine ouverture
let loading = false;
let queued = null; // demande arrivée pendant un chargement
let retryTimer = null;
let retries = 0;
export async function loadCovers(refs) {
  if (loading) {
    queued = [...(queued || []), ...refs];
    return;
  }
  loading = true;
  clearTimeout(retryTimer);
  // Les ratés d'avant repartent avec chaque nouvelle demande
  const asked = [...new Set(refs)].filter((r) => r && (r.startsWith("wiki:") || isBox(r)));
  try {
    // Les images HD déjà sur l'appareil d'abord ; une boîte trouvée se passe de l'image de Wikipédia
    await eachCached(asked.filter((r) => !urls.has(r) && hd[r] === 1).map((r) => `hd:${r}`), (key, blob) => publish(key.slice(3), URL.createObjectURL(blob)));
    for (const ref of asked) {
      if (urls.has(ref)) continue;
      if (hd[ref] === 1) delete hd[ref]; // l'appareil a fait de la place : on la redemandera
      else if (typeof hd[ref] === "string" && navigator.onLine !== false) publish(ref, hd[ref]);
    }
    const wanted = [...new Set([...asked.filter((r) => !coverUrl(r)).map(plainOf), ...failed])].filter((r) => r.startsWith("wiki:") && !urls.has(r) && !noImage.has(r));
    await eachCached(wanted, (ref, blob) => publish(ref, URL.createObjectURL(blob)));
    const missing = wanted.filter((r) => !urls.has(r));
    if (missing.length > 3) setProgress({ done: 0, total: missing.length });
    let done = 0;
    let streak = 0; // échecs d'affilée : au-delà de 6, Wikipédia est injoignable, inutile d'insister
    for (let i = 0; i < missing.length; i += 40) {
      const part = missing.slice(i, i + 40);
      let q;
      try {
        q = await pages(`&titles=${encodeURIComponent(part.map((r) => r.slice(5)).join("|"))}`);
      } catch (e) {
        part.forEach((r) => failed.add(r)); // ce paquet échoue, les suivants continuent
        continue;
      }
      const moved = new Map([...(q.normalized || []), ...(q.redirects || [])].map((m) => [m.from, m.to]));
      const byTitle = new Map((q.pages || []).map((p) => [p.title, p.thumbnail && p.thumbnail.source]));
      const jobs = part.map((ref) => {
        let t = ref.slice(5);
        for (let n = 0; n < 4 && moved.has(t); n++) t = moved.get(t);
        return [ref, byTitle.get(t)];
      });
      const next = async () => {
        for (let job = jobs.shift(); job; job = jobs.shift()) {
          const [ref, src] = job;
          if (!src) noImage.add(ref);
          else if (!urls.has(ref)) {
            try {
              if (streak >= 6) throw new Error("injoignable");
              await download(ref, src);
              failed.delete(ref);
              streak = 0;
            } catch (e) {
              streak++;
              failed.add(ref);
              // Dernière chance : le navigateur l'affiche directement, sans la garder
              if (navigator.onLine !== false && !broken.has(ref)) publish(ref, src);
            }
          }
          done++;
          if (progress) setProgress({ done, total: missing.length });
        }
      };
      await Promise.all([next(), next(), next()]);
    }
  } finally {
    loading = false;
    if (progress) setProgress(null);
  }
  if (queued) {
    const more = queued;
    queued = null;
    return loadCovers([...refs, ...more]);
  }
  // Ce qui a échoué est redemandé tout seul, de moins en moins souvent
  const left = [...failed].filter((r) => !urls.has(r));
  if (left.length) retryTimer = setTimeout(() => loadCovers(left), Math.min(300000, 10000 * 2 ** retries++));
  else retries = 0;
  sharpen(refs);
}

// --- Images HD ---
// Wikipédia n'a que de petites images (environ 270 × 360). Une fois l'app affichée, on cherche mieux en arrière-plan :
// l'affiche de Steam (600 × 900) pour les jeux qui y sont, le scan de la boîte (512 × 456) pour la DS et la 3DS.
const HD_KEY = "rota-hd-covers";
let hd = {}; // référence -> 1 (gardée ici), une adresse (affichée en direct), ou le jour de la dernière recherche sans résultat
try {
  hd = JSON.parse(localStorage.getItem(HD_KEY)) || {};
} catch (e) {}
let hdSave = null;
const today = () => Math.floor(Date.now() / 86400000);
function markHd(ref, value) {
  hd[ref] = value;
  clearTimeout(hdSave);
  hdSave = setTimeout(() => {
    try {
      localStorage.setItem(HD_KEY, JSON.stringify(hd));
    } catch (e) {}
  }, 400);
}
const hasHd = (ref) => hd[ref] === 1 || typeof hd[ref] === "string";
const settled = (ref) => hasHd(ref) || (hd[ref] > 1 && today() - hd[ref] < 30);

const steam = (id) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/library_600x900_2x.jpg`;

// Une image lourde est ramenée à la taille utile à l'écran
async function fitted(blob) {
  const img = await createImageBitmap(blob);
  const k = Math.min(1, 640 / img.width);
  if (k === 1 && blob.type === "image/jpeg") return img.close(), blob;
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return new Promise((resolve) => c.toBlob((b) => resolve(b || blob), "image/jpeg", 0.88));
}

// Prend l'image si elle existe. Vrai si elle est affichée
async function sharper(ref, src) {
  let res = null;
  try {
    res = await fetch(src, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
  } catch (e) {
    if (navigator.onLine === false) throw e;
  }
  if (res && !res.ok) {
    if (res.status === 404 || res.status === 403) return false;
    throw new Error(`refus ${res.status}`);
  }
  const probe = new Image();
  if (!res) {
    // Le site ne se laisse pas lire, mais l'image s'affiche peut-être directement
    probe.src = src;
    if (!(await probe.decode().then(() => true, () => false)) || probe.naturalWidth < 400) return false;
    markHd(ref, src);
    publish(ref, src);
    return true;
  }
  const blob = await res.blob();
  if (!/^image\//.test(blob.type)) return false;
  const best = await fitted(blob);
  const url = URL.createObjectURL(best);
  probe.src = url;
  await probe.decode(); // prête avant de remplacer l'autre : rien ne clignote
  await keep(`hd:${ref}`, best);
  markHd(ref, 1);
  publish(ref, url);
  return true;
}

// Les noms des scans de boîtes, dans un fichier livré avec l'app
let shelf = null;
const nameKey = (t) =>
  String(t)
    .replace(/\([^)]*\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/colours/g, "colors")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|le|la|les|l)\b/g, " ")
    .replace(/ +/g, " ")
    .trim();
async function boxFile(sys, titles) {
  if (!shelf) {
    const data = await (await fetch(new URL("boites-ds.json", document.baseURI))).json();
    shelf = Object.fromEntries(Object.entries(data).map(([k, files]) => [k, files.map((f) => [nameKey(f), f])]));
  }
  const files = shelf[sys] || [];
  const keys = titles.map(nameKey).filter(Boolean);
  // France, puis Europe, puis Amérique
  const best = (list) => list.sort((a, b) => region(a[1]) - region(b[1]) || a[0].length - b[0].length)[0];
  for (const k of keys) {
    const same = best(files.filter(([f]) => f === k));
    if (same) return same[1];
  }
  for (const k of keys) {
    const longer = k.includes(" ") && best(files.filter(([f]) => f.startsWith(`${k} `)));
    if (longer) return longer[1];
  }
  return null;
}
const region = (f) => ["(France", "(Europe", "(World", "(USA"].findIndex((r) => f.includes(r));
const REPO = { ds: "Nintendo_-_Nintendo_DS", "3ds": "Nintendo_-_Nintendo_3DS" };

async function sharpenBox(ref) {
  const [first, name] = ref.slice(4).split("|");
  // Rangé en « DS » ou « 3DS » par erreur : l'autre console en secours
  let sys = first;
  let file = null;
  for (sys of [first, first === "ds" ? "3ds" : "ds"]) if ((file = await boxFile(sys, [name, plainOf(ref).slice(5)]))) break;
  if (!file || !(await sharper(ref, `https://raw.githubusercontent.com/libretro-thumbnails/${REPO[sys]}/master/Named_Boxarts/${encodeURIComponent(file)}.png`))) markHd(ref, today());
}

async function sharpenGame(ref, page) {
  const item = page && page.pageprops && page.pageprops.wikibase_item;
  if (item) {
    const data = await (await get(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${item}&property=P1733&props=&format=json&origin=*`)).json();
    const claims = ((data.claims || {}).P1733 || []).filter((c) => c.rank !== "deprecated" && c.mainsnak.datavalue);
    claims.sort((a, b) => (b.rank === "preferred") - (a.rank === "preferred"));
    for (const c of claims.slice(0, 3)) if (await sharper(ref, steam(c.mainsnak.datavalue.value))) return;
  }
  // Pas sur Steam : l'image de Wikipédia, si elle est plus grande que celle qu'on avait demandée
  const big = page && page.thumbnail;
  if (big && big.width > 380 && (await sharper(ref, big.source))) return;
  markHd(ref, today());
}

let sharpening = null; // demandes en attente pendant une recherche
async function sharpen(refs) {
  const wanted = refs.filter((r) => r && (r.startsWith("wiki:") || isBox(r)) && !settled(r));
  if (sharpening) return void sharpening.push(...wanted);
  if (!wanted.length || navigator.onLine === false) return;
  sharpening = [];
  await wait(1500); // l'écran d'abord
  const todo = [...new Set(wanted)];
  let done = 0;
  let misses = 0;
  const turn = async (jobs, go) => {
    const next = async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        if (misses >= 6 || navigator.onLine === false) return;
        try {
          await go(job);
          misses = 0;
        } catch (e) {
          misses++;
        }
        done++;
        if (todo.length > 3) setProgress({ done, total: todo.length, hd: true });
      }
    };
    await Promise.all([next(), next(), next()]);
  };
  try {
    await turn(todo.filter(isBox), sharpenBox);
    const games = todo.filter((r) => !isBox(r));
    for (let i = 0; i < games.length && misses < 6; i += 40) {
      const part = games.slice(i, i + 40);
      const q = await pages(`&titles=${encodeURIComponent(part.map((r) => r.slice(5)).join("|"))}`, HD_API);
      const moved = new Map([...(q.normalized || []), ...(q.redirects || [])].map((m) => [m.from, m.to]));
      const byTitle = new Map((q.pages || []).map((p) => [p.title, p]));
      await turn([...part], (ref) => {
        let t = ref.slice(5);
        for (let n = 0; n < 4 && moved.has(t); n++) t = moved.get(t);
        return sharpenGame(ref, byTitle.get(t));
      });
    }
  } catch (e) {
    // Wikipédia ne répond pas : ce sera pour la prochaine ouverture
  }
  if (progress && progress.hd) setProgress(null);
  const more = sharpening;
  sharpening = null;
  if (more.length && misses < 6) sharpen(more);
}

// --- Recherche ---
export async function searchCovers(name, kind = "video game") {
  const q = await pages(`&generator=search&gsrlimit=8&gsrsearch=${encodeURIComponent(`${name} ${kind}`)}`);
  return (q.pages || [])
    .filter((p) => p.thumbnail)
    .sort((a, b) => a.index - b.index)
    .map((p) => ({ ref: `wiki:${p.title}`, title: p.title, src: p.thumbnail.source }));
}

// Ne choisit seul que si le titre de la page correspond vraiment au nom du jeu
export async function findCover(name, words, kind) {
  const want = words(name);
  let best = null;
  for (const r of await searchCovers(name, kind)) {
    const got = words(r.title.replace(/\([^)]*\)/g, ""));
    const common = want.filter((w) => got.includes(w)).length;
    const numbers = (list) => list.filter((w) => /^\d+$/.test(w) && w !== "1").sort().join();
    if (numbers(want) !== numbers(got)) continue;
    const score = common / Math.max(want.length, got.length);
    if (score >= 0.6 && (!best || score > best.score)) best = { ref: r.ref, score };
  }
  return best ? best.ref : null;
}

// Wikipédia range les jeux par console (« Category:PlayStation 4 games ») : dit sur lesquelles chaque page est sortie
const SHELVES = { ps3: "PlayStation 3", ps4: "PlayStation 4", ps5: "PlayStation 5", ds: "Nintendo DS", "3ds": "Nintendo 3DS", switch: "Nintendo Switch", "switch 2": "Nintendo Switch 2" };
export async function findConsoles(titles, ids) {
  const shelf = new Map(ids.filter((id) => SHELVES[id]).map((id) => [`Category:${SHELVES[id]} games`, id]));
  const found = new Map(); // titre demandé -> consoles
  const all = [...new Set(titles)];
  if (!shelf.size) return found;
  for (let i = 0; i < all.length; i += 40) {
    const part = all.slice(i, i + 40);
    const q = await pages(`&cllimit=500&clcategories=${encodeURIComponent([...shelf.keys()].join("|"))}&titles=${encodeURIComponent(part.join("|"))}`, `${WIKI}&prop=categories`);
    const moved = new Map([...(q.normalized || []), ...(q.redirects || [])].map((m) => [m.from, m.to]));
    const byTitle = new Map((q.pages || []).map((p) => [p.title, (p.categories || []).map((c) => shelf.get(c.title)).filter(Boolean)]));
    for (const asked of part) {
      let t = asked;
      for (let n = 0; n < 4 && moved.has(t); n++) t = moved.get(t);
      found.set(asked, byTitle.get(t) || []);
    }
  }
  return found;
}

// Image de l'appareil, réduite pour rester légère à synchroniser
export async function coverFromFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 480 / img.naturalWidth, 640 / img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const webp = c.toDataURL("image/webp", 0.8); // deux fois plus léger, là où l'appareil sait l'écrire
    return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// --- Couleur de la tranche, tirée de la jaquette ---
const lastTint = new Map(); // jaquette -> sa dernière couleur
const tints = new Map(); // adresse -> { bg, fg }, ou null si l'image ne se laisse pas lire
let turn = Promise.resolve(); // une image après l'autre, pour ne pas figer l'écran
const light = ([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

async function readTint(url) {
  const img = new Image();
  if (/^http/.test(url)) img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 24;
  c.height = 32;
  const pen = c.getContext("2d", { willReadFrequently: true });
  pen.drawImage(img, 0, 0, 24, 32);
  const px = pen.getImageData(0, 0, 24, 32).data;
  // La teinte la plus présente, avec une préférence pour les couleurs franches
  const bins = new Map();
  for (let i = 0; i < px.length; i += 4) {
    const rgb = [px[i], px[i + 1], px[i + 2]];
    const key = rgb.map((v) => v >> 6).join();
    const bin = bins.get(key) || { n: 0, sum: [0, 0, 0] };
    bin.n++;
    rgb.forEach((v, k) => (bin.sum[k] += v));
    bins.set(key, bin);
  }
  let best = null;
  for (const { n, sum } of bins.values()) {
    const rgb = sum.map((v) => v / n);
    const score = n * (0.25 + (1.5 * (Math.max(...rgb) - Math.min(...rgb))) / 255);
    if (!best || score > best.score) best = { score, rgb };
  }
  // Ni noir complet, qui se perdrait sur le fond, ni gris moyen, où aucun texte ne se lit
  let rgb = best.rgb;
  const l = light(rgb);
  if (l < 0.14) rgb = rgb.map((v) => v + (0.14 - l) * 255);
  else if (l > 0.45 && l < 0.62) rgb = rgb.map((v) => (v * 0.45) / l);
  const fg = light(rgb) > 0.55 ? "#17171A" : "#FFFFFF";
  return { bg: `rgb(${rgb.map((v) => Math.min(255, Math.round(v))).join(" ")})`, fg };
}

export function useTint(ref) {
  const url = useCover(ref);
  const [, again] = useState(0);
  useEffect(() => {
    if (!url || tints.has(url)) return;
    let here = true;
    turn = turn.then(async () => {
      if (!here && !tints.has(url)) return;
      if (!tints.has(url)) tints.set(url, await readTint(url).catch(() => null));
      if (tints.get(url)) lastTint.set(ref, tints.get(url));
      if (here) again((n) => n + 1);
    });
    return () => {
      here = false;
    };
  }, [ref, url]);
  // L'image HD vient d'arriver : la couleur d'avant reste, le temps de lire la nouvelle
  return (url && (tints.get(url) || lastTint.get(ref))) || null;
}
