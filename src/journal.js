// Journal : les jeux finis, année par année, qu'ils soient dans la collection ou non
import { searchForms } from "./links.js";
import { mergeLists } from "./sync.js";

const DAY = 86400000;
export const yearOf = (e) => new Date(e.at).getFullYear();
export const keyOf = (name) => searchForms(name).digits;
// Même nom, même année : même entrée, y compris quand deux appareils la créent chacun de leur côté
const idOf = (name, at) => `${keyOf(name)}|${new Date(at).getFullYear()}`;
// pos : place choisie à la main dans l'année ; la date, elle, ne change pas
const placeOf = (e) => e.pos ?? e.at;
const byDate = (a, b) => placeOf(a) - placeOf(b) || (a.id < b.id ? -1 : 1);

// day : le jour est connu (sinon seulement l'année). auto : ajouté tout seul en passant un jeu en « Terminé »
function entry({ name, console, at, day, auto, cover }) {
  const title = String(name).trim();
  return { id: idOf(title, at), name: title, at, ...(console ? { console: String(console) } : {}), ...(cover ? { cover: String(cover) } : {}), ...(day ? { day: true } : {}), ...(auto ? { auto: true } : {}) };
}

export function cleanJournal(data) {
  if (!Array.isArray(data)) return undefined;
  const seen = new Set();
  return data
    .filter((e) => e && String(e.name || "").trim() && Number(e.at) > 0)
    .map((e) => ({ ...e, ...entry({ ...e, at: Number(e.at) }) }))
    .filter((e) => !seen.has(e.id) && seen.add(e.id))
    .sort(byDate);
}

// Date d'un jeu dont on ne sait que l'année : à la suite de ceux déjà notés cette année-là
function placeIn(list, year) {
  const last = Math.max(0, ...list.filter((e) => yearOf(e) === year).map(placeOf));
  return Math.max(last, new Date(year, 0, 2, 12).getTime()) + 60000;
}

// items : [{ name, console, cover }] dans l'ordre où ils ont été finis
export function withEntries(list, items, year, now = Date.now()) {
  let out = list;
  const current = year === new Date(now).getFullYear();
  items.forEach((x, i) => {
    const e = entry({ ...x, at: current ? now + i : placeIn(out, year), day: current, auto: x.auto });
    if (!out.some((o) => o.id === e.id)) out = [...out, e];
  });
  return out === list ? list : [...out].sort(byDate);
}

export function withEdit(list, id, { name, console, cover, year }) {
  const old = list.find((e) => e.id === id);
  if (!old) return list;
  const rest = list.filter((e) => e.id !== id);
  const moved = year !== yearOf(old);
  const next = { ...entry({ name, console, cover, at: moved ? placeIn(rest, year) : old.at, day: !moved && old.day }), ...(!moved && old.pos !== undefined ? { pos: old.pos } : {}) };
  return [...rest.filter((e) => e.id !== next.id), next].sort(byDate);
}

// Place un jeu entre deux autres. ids : ceux de l'année, du premier fini au dernier
export function withPlace(list, id, ids) {
  const at = ids.indexOf(id);
  const place = (k) => (list.find((e) => e.id === k) ? placeOf(list.find((e) => e.id === k)) : undefined);
  const [prev, next] = [place(ids[at - 1]), place(ids[at + 1])];
  if (at < 0 || (prev === undefined && next === undefined)) return list;
  const pos = prev === undefined ? next - 60000 : next === undefined ? prev + 60000 : (prev + next) / 2;
  return list.map((e) => (e.id === id ? { ...e, pos } : e)).sort(byDate);
}

// « Terminé » enlevé juste après avoir été mis : c'était une erreur. Plus tard, c'est qu'on y rejoue : l'entrée reste
export const withoutRecent = (list, name, now = Date.now()) => {
  const next = list.filter((e) => !(e.auto && now - e.at < DAY && e.id === idOf(name, e.at)));
  return next.length === list.length ? list : next;
};

export function mergeJournal(base, local, remote) {
  const l = cleanJournal(local) || [];
  const r = cleanJournal(remote); // absent si l'autre appareil a une version sans journal
  return r ? mergeLists(cleanJournal(base) || [], l, r, (e) => e.id).sort(byDate) : l;
}
