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

async function cached(ref) {
  const d = await db();
  if (!d) return null;
  return new Promise((resolve) => {
    const req = d.transaction("img").objectStore("img").get(ref);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

async function keep(ref, blob) {
  const d = await db();
  if (!d) return;
  try {
    d.transaction("img", "readwrite").objectStore("img").put(blob, ref);
  } catch (e) {}
}

async function pages(params) {
  const res = await fetch(API + params);
  if (!res.ok) throw new Error("wikipedia");
  return (await res.json()).query || {};
}

async function download(ref, src) {
  try {
    const res = await fetch(src);
    if (!res.ok) return;
    const blob = await res.blob();
    keep(ref, blob);
    publish(ref, URL.createObjectURL(blob));
  } catch (e) {
    publish(ref, src); // affichable en ligne, même si l'image n'a pas pu être gardée
  }
}

let loading = false;
let queued = null; // demande arrivée pendant un chargement
export async function loadCovers(refs) {
  if (loading) {
    queued = [...(queued || []), ...refs];
    return;
  }
  loading = true;
  try {
    const wanted = [...new Set(refs)].filter((r) => r && r.startsWith("wiki:") && !urls.has(r));
    const missing = [];
    for (const ref of wanted) {
      const blob = await cached(ref);
      if (blob) publish(ref, URL.createObjectURL(blob));
      else missing.push(ref);
    }
    for (let i = 0; i < missing.length; i += 40) {
      const part = missing.slice(i, i + 40);
      const q = await pages(`&titles=${encodeURIComponent(part.map((r) => r.slice(5)).join("|"))}`);
      const moved = new Map([...(q.normalized || []), ...(q.redirects || [])].map((m) => [m.from, m.to]));
      const byTitle = new Map((q.pages || []).map((p) => [p.title, p.thumbnail && p.thumbnail.source]));
      const jobs = part.map((ref) => {
        let t = ref.slice(5);
        for (let n = 0; n < 4 && moved.has(t); n++) t = moved.get(t);
        return [ref, byTitle.get(t)];
      });
      const next = async () => {
        for (let job = jobs.shift(); job; job = jobs.shift()) if (job[1]) await download(job[0], job[1]);
      };
      await Promise.all([next(), next(), next(), next()]);
    }
  } catch (e) {
    // hors connexion : nouvel essai au retour du réseau
  } finally {
    loading = false;
  }
  if (queued) {
    const more = queued;
    queued = null;
    await loadCovers(more);
  }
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
