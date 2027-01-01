// Jaquettes des jeux. La collection ne garde qu'une référence courte (« wiki:Titre de la page ») ;
// l'image vient de Wikipédia et reste ensuite sur l'appareil pour marcher hors connexion.
import { useEffect, useState, useSyncExternalStore } from "react";
import { EXCLUSIVES, psImage } from "./exclusives.js";
import { looseKey, nameKey } from "./names.js";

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
const NONE = [];
const HD_KEY = "rota-hd-covers";
let hd = {}; // référence -> 1 (gardée ici), une adresse (affichée en direct), ou le jour de la dernière recherche sans résultat
try {
  hd = JSON.parse(localStorage.getItem(HD_KEY)) || {};
  // Depuis la 5.7, on sait en trouver plus : les recherches sans résultat repartent
  if (localStorage.getItem("rota-hd-search") !== "2") {
    for (const k in hd) if (hd[k] > 1) delete hd[k];
    localStorage.setItem("rota-hd-search", "2");
  }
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

const steam = (id, file) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/${file}`;

// Les adresses relevées chez Steam à la mise en ligne (scripts/affiches.mjs)
let table = null;
const steamTable = () =>
  (table =
    table ||
    fetch(new URL("affiches.json", document.baseURI))
      .then((r) => r.json())
      .catch(() => ((table = null), { names: {}, loose: {}, apps: {} })));

// Les numéros Steam d'un jeu, gardés d'une fois sur l'autre
const IDS_KEY = "rota-steam-ids";
let ids = {};
try {
  ids = JSON.parse(localStorage.getItem(IDS_KEY)) || {};
} catch (e) {}
async function steamIds(ref, item) {
  const known = ids[ref];
  if (Array.isArray(known) || (known && today() - known < 30)) return Array.isArray(known) ? known : [];
  const title = ref.slice(5);
  const { names, loose } = await steamTable();
  const key = nameKey(title);
  let list = [];
  // Une année dans le titre veut dire que plusieurs jeux portent ce nom : seule la fiche du jeu peut trancher
  if (names[key] && !/\(\d{4}/.test(title)) list = [names[key]];
  else {
    if (item === undefined) {
      const q = await pages(`&titles=${encodeURIComponent(title)}`, HD_API);
      item = ((q.pages || [])[0] || {}).pageprops;
      item = item && item.wikibase_item;
    }
    if (item) {
      const data = await (await get(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${item}&property=P1733&props=&format=json&origin=*`)).json();
      const claims = ((data.claims || {}).P1733 || []).filter((c) => c.rank !== "deprecated" && c.mainsnak.datavalue);
      list = claims
        .sort((a, b) => (b.rank === "preferred") - (a.rank === "preferred"))
        .slice(0, 3)
        .map((c) => Number(c.mainsnak.datavalue.value));
    }
    const near = loose[key] || names[looseKey(title)] || loose[looseKey(title)];
    if (!list.length && near) list = [near];
  }
  ids[ref] = list.length ? list : today();
  try {
    localStorage.setItem(IDS_KEY, JSON.stringify(ids));
  } catch (e) {}
  return list;
}

// Une image lourde est ramenée à la taille utile à l'écran
async function fitted(blob, max = 640) {
  const img = await createImageBitmap(blob);
  const k = Math.min(1, max / img.width);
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
  if (probe.naturalWidth < 400) return false;
  await keep(`hd:${ref}`, best);
  markHd(ref, 1);
  publish(ref, url);
  return true;
}

// Les noms des scans de boîtes, dans un fichier livré avec l'app
let shelf = null;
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

const posterOf = async (ref, id, apps) => {
  const coded = apps[id] && apps[id][0];
  return (coded && (await sharper(ref, steam(id, `${coded}.jpg`)))) || (await sharper(ref, steam(id, "library_600x900_2x.jpg")));
};
async function sharpenGame(ref, page) {
  const [own] = EXCLUSIVES[nameKey(ref.slice(5))] || NONE;
  if (own && (await sharper(ref, psImage(own)))) return;
  const { apps } = await steamTable();
  for (const id of await steamIds(ref, (page && page.pageprops && page.pageprops.wikibase_item) || null)) if (await posterOf(ref, id, apps)) return;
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

// Vrai si l'affiche supporte d'être montrée en grand
export const isSharp = (ref) => String(ref).startsWith("data:") || hasHd(ref);

// --- Grande image sans titre, et logo du jeu ---
// Steam donne pour chaque jeu une image de 3840 × 1240 et son logo détouré. Demandés seulement pour le jeu qu'on regarde.
const ART_KEY = "rota-art";
let artInfo = {}; // référence -> { x, logo: [largeur, hauteur], at } une fois gardés ici, ou le jour d'une recherche sans résultat
try {
  artInfo = JSON.parse(localStorage.getItem(ART_KEY)) || {};
} catch (e) {}
const arts = new Map(); // référence -> { url, x, logo, ratio }
const saveArt = (ref, info) => {
  artInfo[ref] = info;
  try {
    localStorage.setItem(ART_KEY, JSON.stringify(artInfo));
  } catch (e) {}
};
const showArt = (ref, art) => {
  arts.set(ref, art);
  watchers.forEach((f) => f());
};

// Télécharge une image. { blob } si le site la laisse lire, { src } si elle ne peut que s'afficher, null si elle n'existe pas
async function grab(src, minWidth) {
  let res = null;
  try {
    res = await fetch(src, { signal: AbortSignal.timeout ? AbortSignal.timeout(25000) : undefined });
  } catch (e) {
    if (navigator.onLine === false) throw e;
  }
  if (res && !res.ok) {
    if (res.status === 404 || res.status === 403) return null;
    throw new Error(`refus ${res.status}`);
  }
  const probe = new Image();
  if (!res) {
    probe.src = src;
    return (await probe.decode().then(() => true, () => false)) && probe.naturalWidth >= minWidth ? { src, w: probe.naturalWidth, h: probe.naturalHeight } : null;
  }
  const blob = await res.blob();
  return /^image\//.test(blob.type) ? { blob } : null;
}

const canvasOf = (img, w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const pen = c.getContext("2d", { willReadFrequently: true });
  pen.drawImage(img, 0, 0, w, h);
  return [c, pen];
};

// Où regarder dans l'image : la bande la plus riche en détails, avec une préférence pour le milieu
async function focusOf(blob) {
  const img = await createImageBitmap(blob);
  const [W, H] = [120, 39];
  const px = canvasOf(img, W, H)[1].getImageData(0, 0, W, H).data;
  img.close();
  const lum = (x, y) => {
    const i = (y * W + x) * 4;
    return 0.3 * px[i] + 0.6 * px[i + 1] + 0.1 * px[i + 2];
  };
  const col = Array.from({ length: W }, (_, x) => {
    let n = 0;
    for (let y = 1; y < H - 1; y++) if (x && x < W - 1) n += Math.min(60, Math.abs(lum(x + 1, y) - lum(x - 1, y))) + Math.min(60, Math.abs(lum(x, y + 1) - lum(x, y - 1)));
    return n;
  });
  const wide = Math.round(W * 0.2);
  let best = [0, 0.5];
  for (let x = 0; x + wide <= W; x++) {
    const at = (x + wide / 2) / W;
    const score = col.slice(x, x + wide).reduce((a, b) => a + b, 0) * (1 - 0.9 * Math.abs(at - 0.52));
    if (score > best[0]) best = [score, at];
  }
  return Math.round(best[1] * 100) / 100;
}

// L'affiche est déjà centrée sur le personnage : on le retrouve dans la grande image en la glissant dessus, à plusieurs tailles.
// Quand l'affiche montre autre chose, la ressemblance reste sous 0,64
async function subjectOf(blob, ref) {
  const poster = coverUrl(ref);
  if (!poster || /^http/.test(poster)) return null;
  const read = async (src, w, h) => {
    const img = typeof src === "string" ? await loadImage(src) : await createImageBitmap(src);
    const ratio = (img.naturalWidth || img.width) / (img.naturalHeight || img.height);
    const W = w || Math.round(h * ratio);
    return { w: W, h, px: canvasOf(img, W, h)[1].getImageData(0, 0, W, h).data };
  };
  const big = await read(blob, 124, 40);
  let best = [0.68, null];
  for (const k of [0.77, 0.85, 0.93, 1, 1.1, 1.2, 1.32, 1.45, 1.6, 1.76, 1.95, 2.15]) {
    const p = await read(poster, 0, Math.round(40 * k));
    const [x0, x1, y0, y1] = [Math.floor(p.w * 0.08), Math.floor(p.w * 0.92), Math.floor(p.h * 0.34), Math.floor(p.h * 0.72)];
    const [a, b] = [y1 - y0, x1 - x0];
    if (a > big.h || b > big.w) continue;
    const n = a * b;
    const t = new Float32Array(n * 3);
    const mean = [0, 0, 0];
    for (let y = 0; y < a; y++) for (let x = 0; x < b; x++) for (let c = 0; c < 3; c++) mean[c] += (t[(y * b + x) * 3 + c] = p.px[((y + y0) * p.w + x + x0) * 4 + c]) / n;
    let tt = 0;
    for (let i = 0; i < t.length; i++) tt += (t[i] -= mean[i % 3]) ** 2;
    for (let Y = 0; Y + a <= big.h; Y += 2)
      for (let X = 0; X + b <= big.w; X++) {
        let [cross, sq] = [0, 0];
        const sum = [0, 0, 0];
        for (let y = 0; y < a; y++)
          for (let x = 0; x < b; x++) {
            const at = ((Y + y) * big.w + X + x) * 4;
            for (let c = 0; c < 3; c++) {
              const v = big.px[at + c];
              cross += v * t[(y * b + x) * 3 + c]; // t est centré : la moyenne de v ne compte pas
              sum[c] += v;
              sq += v * v;
            }
          }
        const spread = sq - (sum[0] ** 2 + sum[1] ** 2 + sum[2] ** 2) / n;
        const alike = spread > 0 && tt > 0 ? cross / Math.sqrt(spread * tt) : 0;
        if (alike > best[0]) best = [alike, (X + b / 2) / big.w];
      }
    await wait(0); // laisse l'écran respirer entre deux tailles
  }
  return best[1] && Math.round(best[1] * 100) / 100;
}
const loadImage = async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

// Le logo arrive au milieu d'un cadre vide : on enlève les bords transparents
async function trimmed(blob) {
  const img = await createImageBitmap(blob);
  const [w, h] = [img.width, img.height];
  const [c, pen] = canvasOf(img, w, h);
  img.close();
  const px = pen.getImageData(0, 0, w, h).data;
  let [l, t, r, b] = [w, h, 0, 0];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (px[(y * w + x) * 4 + 3] > 40) {
        if (x < l) l = x;
        if (x > r) r = x;
        if (y < t) t = y;
        if (y > b) b = y;
      }
  if (r - l < 40 || b - t < 12) return null; // vide
  let [n, sum] = [0, 0];
  for (let i = 0; i < px.length; i += 16) if (px[i + 3] > 160) n++, (sum += 0.3 * px[i] + 0.6 * px[i + 1] + 0.1 * px[i + 2]);
  const out = document.createElement("canvas");
  out.width = r - l + 1;
  out.height = b - t + 1;
  out.getContext("2d").drawImage(c, l, t, out.width, out.height, 0, 0, out.width, out.height);
  return { blob: await new Promise((ok) => out.toBlob(ok, "image/png")), w: out.width, h: out.height, dark: sum / (n || 1) < 70 };
}

async function findArt(ref) {
  const [, own] = EXCLUSIVES[nameKey(ref.slice(5))] || NONE;
  const { apps } = await steamTable();
  const list = await steamIds(ref);
  let pic = own ? await grab(psImage(own), 1000) : null;
  let logo = null;
  for (const id of list) {
    const coded = apps[id] && apps[id][1];
    if (!pic && coded) pic = await grab(steam(id, `${coded}.jpg`), 1000);
    if (!pic) pic = (await grab(steam(id, "library_hero_2x.jpg"), 1000)) || (await grab(steam(id, "library_hero.jpg"), 1000));
    if (!pic) continue;
    if (!hasHd(ref)) await posterOf(ref, id, apps).catch(() => false); // elle sert à cadrer
    logo = await grab(steam(id, "logo.png"), 100).catch(() => null);
    break;
  }
  if (!pic) return saveArt(ref, today());
  const cut = logo && logo.blob ? await trimmed(logo.blob).catch(() => null) : logo && logo.src ? { src: logo.src, w: logo.w, h: logo.h } : null;
  if (!pic.blob) return showArt(ref, { url: pic.src, x: 0.55, logo: cut && cut.src, ratio: cut && cut.w / cut.h });
  const best = await fitted(pic.blob, 2880);
  const x = (await subjectOf(best, ref).catch(() => null)) || (await focusOf(best).catch(() => 0.55));
  const url = URL.createObjectURL(best);
  const probe = new Image();
  probe.src = url;
  await probe.decode(); // prête avant de s'afficher : rien ne clignote
  await keep(`art:${ref}`, best);
  if (cut && cut.blob) await keep(`logo:${ref}`, cut.blob);
  saveArt(ref, { x, logo: cut && cut.blob ? [cut.w, cut.h, cut.dark ? 1 : 0] : 0 });
  showArt(ref, { url, x, logo: cut && (cut.blob ? URL.createObjectURL(cut.blob) : cut.src), ratio: cut && cut.w / cut.h, dark: !!(cut && cut.dark) });
}

const artQueue = [];
let artBusy = 0;
async function nextArt() {
  if (artBusy >= 2 || !artQueue.length) return;
  artBusy++;
  const ref = artQueue.shift();
  try {
    const info = artInfo[ref];
    if (info && typeof info === "object") {
      const got = {};
      await eachCached([`art:${ref}`, `logo:${ref}`], (key, blob) => (got[key.slice(0, 3)] = URL.createObjectURL(blob)));
      if (got.art) showArt(ref, { url: got.art, x: info.x, logo: got.log || null, ratio: info.logo ? info.logo[0] / info.logo[1] : null, dark: !!(info.logo && info.logo[2]) });
    }
    if (!arts.has(ref) && navigator.onLine !== false) await findArt(ref);
  } catch (e) {
    wantedArt.delete(ref); // redemandée la prochaine fois
  }
  if (!arts.has(ref)) {
    noArt.add(ref);
    watchers.forEach((f) => f());
  }
  artBusy--;
  nextArt();
}
const wantedArt = new Set();
const noArt = new Set();
export function loadArt(cover, later) {
  const ref = isBox(cover) ? null : cover;
  if (!ref || !ref.startsWith("wiki:") || arts.has(ref)) return;
  if (wantedArt.has(ref)) {
    // Déjà dans la file pour plus tard : elle passe devant
    const at = later ? -1 : artQueue.indexOf(ref);
    if (at > 0) artQueue.unshift(...artQueue.splice(at, 1));
    return;
  }
  const info = artInfo[ref];
  if (typeof info === "number" && today() - info < 30) return void noArt.add(ref);
  noArt.delete(ref);
  wantedArt.add(ref);
  if (later) artQueue.push(ref);
  else artQueue.unshift(ref); // le dernier demandé est celui qu'on regarde
  nextArt();
}
// Les voisins d'une grande image, sans presser (et pas du tout en mode économie de données)
export function loadArtLater(covers) {
  if (navigator.connection && navigator.connection.saveData) return;
  covers.forEach((c) => loadArt(c, true));
}
// L'image, undefined pendant qu'on la cherche, null s'il n'y en a pas
export function useArt(cover) {
  useEffect(() => loadArt(cover), [cover]);
  return useSyncExternalStore(
    (f) => {
      watchers.add(f);
      return () => watchers.delete(f);
    },
    () => arts.get(cover) || (wantedArt.has(cover) && !noArt.has(cover) ? undefined : null)
  );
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
    const k = Math.min(1, 600 / img.naturalWidth, 800 / img.naturalHeight);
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
