// Jaquettes des jeux. La collection ne garde qu'une référence courte (« wiki:Titre de la page ») ;
// l'image vient de Wikipédia et reste ensuite sur l'appareil pour marcher hors connexion.
import { useEffect, useState, useSyncExternalStore } from "react";

const WIKI = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1";
const API = `${WIKI}&prop=pageimages&pilicense=any&piprop=thumbnail&pithumbsize=330&pilimit=50`;
const urls = new Map(); // référence -> adresse affichable
const watchers = new Set();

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
    () => (!ref || ref === "none" ? null : ref.startsWith("data:") ? ref : urls.get(ref) || null)
  );
}

export const coverUrl = (ref) => (!ref || ref === "none" ? null : ref.startsWith("data:") ? ref : urls.get(ref) || null);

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
export function coverBroken(ref) {
  if (!ref || !urls.has(ref)) return;
  const n = (broken.get(ref) || 0) + 1;
  broken.set(ref, n);
  urls.delete(ref);
  keep(ref, null);
  failed.add(ref);
  watchers.forEach((f) => f());
  if (n < 3) setTimeout(() => loadCovers([ref]), 8000 * n);
}

// Vrai si on sait que cette jaquette ne s'affiche pas (et pas juste qu'elle charge encore)
export const coverFailed = (ref) => !!ref && !urls.has(ref) && (noImage.has(ref) || failed.has(ref));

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
  const wanted = [...new Set([...refs, ...failed])].filter((r) => r && r.startsWith("wiki:") && !urls.has(r) && !noImage.has(r));
  try {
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
    return loadCovers(more);
  }
  // Ce qui a échoué est redemandé tout seul, de moins en moins souvent
  const left = [...failed].filter((r) => !urls.has(r));
  if (left.length) retryTimer = setTimeout(() => loadCovers(left), Math.min(300000, 10000 * 2 ** retries++));
  else retries = 0;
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
    const k = Math.min(1, 300 / img.naturalWidth, 420 / img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// --- Couleur de la tranche, tirée de la jaquette ---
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
      if (here) again((n) => n + 1);
    });
    return () => {
      here = false;
    };
  }, [url]);
  return (url && tints.get(url)) || null;
}
