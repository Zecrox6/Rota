// Jaquettes des jeux. La collection ne garde qu'une référence courte (« wiki:Titre de la page ») ;
// l'image vient de Wikipédia et reste ensuite sur l'appareil pour marcher hors connexion.
import { useSyncExternalStore } from "react";

const API = "https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages&pilicense=any&piprop=thumbnail&pithumbsize=330&pilimit=50";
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
      } catch (e) {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

// Le stockage peut être bloqué ou plein : les jaquettes doivent s'afficher quand même
async function cached(ref) {
  const d = await db();
  if (!d) return null;
  return new Promise((resolve) => {
    setTimeout(() => resolve(null), 3000);
    try {
      const req = d.transaction("img").objectStore("img").get(ref);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function keep(ref, blob) {
  const d = await db();
  if (!d) return;
  try {
    d.transaction("img", "readwrite").objectStore("img").put(blob, ref);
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
      if (turn >= 1) throw e;
    }
    if (res && res.ok) return res;
    if (res && res.status !== 429 && res.status < 500) throw new Error(`refus ${res.status}`);
    if (turn >= 3) throw new Error("wikipedia");
    const asked = res ? Number(res.headers.get("retry-after")) * 1000 : 0;
    pauseUntil = Math.max(pauseUntil, Date.now() + Math.min(30000, asked || 1500 * 2 ** turn));
  }
}

async function pages(params) {
  const data = await (await get(API + params)).json();
  if (data.error) throw new Error(data.error.code);
  return data.query || {};
}

async function download(ref, src) {
  const blob = await (await get(src)).blob();
  if (!/^image\//.test(blob.type)) throw new Error("pas une image");
  keep(ref, blob);
  publish(ref, URL.createObjectURL(blob));
}

// --- Avancement, affiché sous le titre de la collection ---
let progress = null; // { done, total } pendant un chargement
const setProgress = (p) => {
  progress = p;
  watchers.forEach((f) => f());
};
export function useCoverProgress() {
  return useSyncExternalStore(
    (f) => {
      watchers.add(f);
      return () => watchers.delete(f);
    },
    () => progress
  );
}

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
  const wanted = [...new Set(refs)].filter((r) => r && r.startsWith("wiki:") && !urls.has(r) && !noImage.has(r));
  const missing = [];
  let failed = 0;
  try {
    for (const ref of wanted) {
      const blob = await cached(ref);
      if (blob) publish(ref, URL.createObjectURL(blob));
      else missing.push(ref);
    }
    if (missing.length > 3) setProgress({ done: 0, total: missing.length });
    let done = 0;
    for (let i = 0; i < missing.length; i += 40) {
      const part = missing.slice(i, i + 40);
      let q;
      try {
        q = await pages(`&titles=${encodeURIComponent(part.map((r) => r.slice(5)).join("|"))}`);
      } catch (e) {
        failed += part.length; // ce paquet échoue, les suivants continuent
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
          else {
            try {
              await download(ref, src);
            } catch (e) {
              failed++;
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
    const more = [...queued, ...refs];
    queued = null;
    return loadCovers(more);
  }
  // Ce qui a échoué est redemandé tout seul, de moins en moins souvent
  if (failed) retryTimer = setTimeout(() => loadCovers(refs), Math.min(300000, 10000 * 2 ** retries++));
  else retries = 0;
}

// --- Recherche ---
export async function searchCovers(name) {
  const q = await pages(`&generator=search&gsrlimit=8&gsrsearch=${encodeURIComponent(`${name} video game`)}`);
  return (q.pages || [])
    .filter((p) => p.thumbnail)
    .sort((a, b) => a.index - b.index)
    .map((p) => ({ ref: `wiki:${p.title}`, title: p.title, src: p.thumbnail.source }));
}

// Ne choisit seul que si le titre de la page correspond vraiment au nom du jeu
export async function findCover(name, words) {
  const want = words(name);
  let best = null;
  for (const r of await searchCovers(name)) {
    const got = words(r.title.replace(/\([^)]*\)/g, ""));
    const common = want.filter((w) => got.includes(w)).length;
    const numbers = (list) => list.filter((w) => /^\d+$/.test(w) && w !== "1").sort().join();
    if (numbers(want) !== numbers(got)) continue;
    const score = common / Math.max(want.length, got.length);
    if (score >= 0.6 && (!best || score > best.score)) best = { ref: r.ref, score };
  }
  return best ? best.ref : "none";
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
