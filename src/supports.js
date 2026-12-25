// Les supports (consoles, boutiques, PC…) : leur nom et leur couleur, au choix de l'utilisateur
import { useSyncExternalStore } from "react";
import { mergeLists } from "./sync.js";

const GREY = "#6B6F76";
const DARK = "#1B1B1F";
const START = [
  ["PS5", "#1F69E0"], ["PS4", "#6EC1FF"], ["Switch 2", "#D92B34"], ["Switch", "#D92B34"], ["3DS", "#3DD6D0"], ["DS", "#FFD23F"],
  ["Xbox", "#107C10"], ["GOG", "#8A3FD1"], ["PC", GREY], ["Mobile", GREY],
];
// Trois rangées de sept, du plus vif au plus calme
export const PALETTE = [
  "#D92B34", "#F4811F", "#FFD23F", "#A4D93B", "#107C10", "#3DD6D0", "#1F69E0",
  "#E0408F", "#FF8A73", "#B8860B", "#8FE3B0", "#0B7A75", "#6EC1FF", "#8A3FD1",
  "#8E1B3A", "#8B5A3C", "#F1F1F4", "#C3A6FF", "#2B3F9E", "#4A5568", GREY,
];

const idOf = (name) => String(name).trim().toLowerCase();
// menu : true ou false si l'utilisateur a choisi, sinon le support apparaît dès qu'il a un jeu
// group : la même clé pour les supports assemblés dans une seule catégorie
const make = (name, color, menu, group) => ({ id: idOf(name), name: String(name).trim(), color, ...(typeof menu === "boolean" ? { menu } : {}), ...(group ? { group: String(group) } : {}) });
const starting = () => START.map(([name, color]) => make(name, color));

export function cleanSupports(data) {
  if (!Array.isArray(data)) return undefined;
  const seen = new Set();
  const kept = data.filter((s) => s && idOf(s.name || "") && !seen.has(idOf(s.name)) && seen.add(idOf(s.name)));
  // Une catégorie assemblée dont il ne reste qu'un support redevient ce support
  const alone = (s) => !s.group || kept.filter((x) => x.group === s.group).length < 2;
  const out = kept.map((s) => make(s.name, /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : GREY, s.menu, alone(s) ? undefined : s.group));
  // Les supports assemblés restent côte à côte, même quand l'ordre vient de l'autre appareil
  return out.flatMap((s, i) => (!s.group ? [s] : out.findIndex((x) => x.group === s.group) === i ? out.filter((x) => x.group === s.group) : []));
}

let list = starting();
let custom = false; // tant que rien n'a été changé, la liste de l'autre appareil l'emporte
const watchers = new Set();
const watch = (f) => {
  watchers.add(f);
  return () => watchers.delete(f);
};
export const useSupports = () => useSyncExternalStore(watch, () => list);
export const getSupports = () => list;
export const savedSupports = () => (custom ? list : undefined);
export function putSupports(next) {
  const clean = cleanSupports(next);
  custom = !!clean;
  list = clean || starting();
  watchers.forEach((f) => f());
}

// --- Modifications : chacune renvoie la nouvelle liste ---
const free = (from) => PALETTE.find((c) => !from.some((s) => s.color.toLowerCase() === c.toLowerCase())) || GREY;
export const findSupport = (name, from = list) => from.find((s) => s.id === idOf(name));
// « PS4 Pro » compte comme PS4, « Nintendo Switch » comme Switch
const supportFor = (name) => {
  const id = idOf(name).replace(/^nintendo (?=switch)/, "");
  const hit = findSupport(id);
  if (hit || !/^(ps\d|3?ds|switch|xbox)\b/.test(id)) return hit;
  return list.filter((s) => id.startsWith(`${s.id} `)).sort((a, b) => b.id.length - a.id.length)[0];
};
export const withSupport = (name, from = list, color) => (!idOf(name) || findSupport(name, from) ? from : [...from, make(name, color || free(from))]);
export const withColor = (id, color) => list.map((s) => (s.id === id ? { ...s, color } : s));
export const withoutSupport = (id) => list.filter((s) => s.id !== id);
export const withStartColors = () => {
  const first = starting();
  // L'ordre choisi reste ; un support de départ retiré revient à la fin
  return [...list.map((s) => ({ ...s, color: (first.find((x) => x.id === s.id) || s).color })), ...first.filter((s) => !findSupport(s.name))];
};

// --- Catégories : un support chacune, ou plusieurs supports assemblés au choix de l'utilisateur ---
const mates = (s, from = list) => (s.group ? from.filter((x) => x.group === s.group) : [s]);
const categoryOf = (s) => mates(s).map((x) => x.name).join("/");
const partsOf = (name) => String(name).split("/").map((n) => n.trim()).filter(Boolean);
export function consoleGroup(name) {
  if (!name) return "Autre";
  const own = supportFor(name);
  if (own) return categoryOf(own);
  const all = partsOf(name).map((n) => (supportFor(n) ? categoryOf(supportFor(n)) : n));
  return all.length > 1 && new Set(all).size === 1 ? all[0] : name;
}
// Les consoles précises d'un jeu : « PS4/PS5 » donne ps4 et ps5
export const placesOf = (name) => (supportFor(name || "") ? [supportFor(name).id] : partsOf(name || "").map((n) => (supportFor(n) || { id: idOf(n) }).id));
// « PS4/PS5 » alors que PS4 et PS5 sont séparées : les consoles entre lesquelles choisir, sinon null
export function choicesFor(name) {
  if (!name || supportFor(name) || !String(name).includes("/")) return null;
  const all = partsOf(name).map(supportFor);
  return all.length > 1 && all.every(Boolean) && consoleGroup(name) === name && new Set(all.map(categoryOf)).size > 1 ? [...new Set(all.map((s) => s.name))] : null;
}
export const categoryMembers = (id) => mates(findSupport(id) || {}).filter((s) => s.id);
const regroup = (from, ids) => from.map((s) => (ids.includes(s.id) ? { ...s, group: ids.length > 1 ? ids.join("+") : undefined } : s));
// Assemble la catégorie de `id` avec celle de `other`, ou en sort `other` s'il y est déjà
export function withTogether(id, other) {
  const me = findSupport(id);
  const it = findSupport(other);
  if (!me || !it || me.id === it.id) return list;
  const mine = mates(me).map((s) => s.id);
  if (mine.includes(it.id)) {
    const out = regroup(list, mine.filter((x) => x !== it.id)).map((s) => (s.id === it.id ? { ...s, group: undefined } : s));
    // Celui qui part se range juste après les autres
    const rest = out.filter((s) => s.id !== it.id);
    const last = Math.max(...mine.filter((x) => x !== it.id).map((x) => rest.findIndex((s) => s.id === x)));
    return [...rest.slice(0, last + 1), out.find((s) => s.id === it.id), ...rest.slice(last + 1)];
  }
  const ids = list.map((s) => s.id).filter((x) => mine.includes(x) || mates(it).some((s) => s.id === x));
  const menus = ids.map((x) => findSupport(x).menu);
  const menu = menus.includes(true) ? true : menus.every((m) => m === false) ? false : undefined;
  const next = regroup(list, ids).map((s) => (ids.includes(s.id) ? { ...s, menu } : s));
  const at = list.findIndex((s) => mine.includes(s.id));
  const apart = (part) => part.filter((s) => !ids.includes(s.id));
  return [...apart(next.slice(0, at)), ...next.filter((s) => ids.includes(s.id)), ...apart(next.slice(at))];
}
export const withApart = (id) => {
  const ids = categoryMembers(id).map((s) => s.id);
  return list.map((s) => (ids.includes(s.id) ? { ...s, group: undefined } : s));
};
// Avant la 4.1, PS4 et PS5 allaient toujours ensemble et partaient du même bleu : on les distingue une fois
export const withTwoBlues = () => {
  const [a, b] = [findSupport("PS4"), findSupport("PS5")];
  return a && b && a.color.toUpperCase() === "#1F69E0" && b.color.toUpperCase() === "#1F69E0" ? withColor("ps4", "#6EC1FF") : null;
};

// --- Menu de Collection : barre latérale sur ordinateur, filtres sur téléphone ---
// Les supports assemblés se montrent et se cachent ensemble
const choice = (family, familyOf) => (list.find((s) => s.menu !== undefined && familyOf(s.name) === family) || {}).menu;
export function inMenu(family, count, familyOf) {
  const wanted = choice(family, familyOf);
  return wanted === undefined ? count > 0 : wanted;
}
export const withMenu = (family, menu, familyOf) => list.map((s) => (familyOf(s.name) === family ? { ...s, menu } : s));
// counts : nombre de jeux par famille. Ajoute les familles vides à montrer, retire les cachées
export function menuFamilies(counts, familyOf) {
  const all = new Map(counts);
  list.forEach((s) => s.menu && !all.has(familyOf(s.name)) && all.set(familyOf(s.name), 0));
  return [...all]
    .filter(([family]) => choice(family, familyOf) !== false && (all.get(family) > 0 || counts.has(family) || choice(family, familyOf)))
    .sort((a, b) => supportRank(a[0]) - supportRank(b[0]) || a[0].localeCompare(b[0]));
}

// --- Ordre : des supports assemblés restent toujours côte à côte ---
// Place un support à la position `to` ; le reste de sa famille le suit
export function withMoved(id, to, familyOf) {
  const from = list.findIndex((s) => s.id === id);
  if (from < 0) return list;
  const me = list[from];
  const mine = familyOf(me.name);
  const others = list.filter((s) => s.id !== id);
  const family = (i) => others[i] && familyOf(others[i].name);
  let at = to;
  // Lâché au milieu d'une autre famille : on la dépasse, dans le sens du geste
  while (family(at) && family(at) !== mine && family(at - 1) === family(at)) at += to < from ? -1 : 1;
  const next = [...others.slice(0, at), me, ...others.slice(at)];
  const kin = next.filter((s) => familyOf(s.name) === mine);
  const first = next.indexOf(kin[0]);
  if (kin.every((s, i) => next[first + i] === s)) return next;
  const rest = (part) => part.filter((s) => familyOf(s.name) !== mine);
  return [...rest(others.slice(0, at)), ...list.filter((s) => familyOf(s.name) === mine), ...rest(others.slice(at))];
}
// Déplace toute une famille. order : les familles du menu dans le nouvel ordre ; celles qui sont masquées ne bougent pas
export function withFamilyMoved(family, order, familyOf) {
  const mine = list.filter((s) => familyOf(s.name) === family);
  const rest = list.filter((s) => familyOf(s.name) !== family);
  const known = order.filter((f) => f === family || rest.some((s) => familyOf(s.name) === f));
  const i = known.indexOf(family);
  const after = rest.map((s) => familyOf(s.name)).lastIndexOf(known[i - 1]);
  const at = i > 0 ? after + 1 : rest.findIndex((s) => familyOf(s.name) === known[1]);
  return !mine.length || at < 0 ? list : [...rest.slice(0, at), ...mine, ...rest.slice(at)];
}

export function mergeSupports(base, local, remote) {
  const l = cleanSupports(local);
  const r = cleanSupports(remote); // absent si l'autre appareil a une version sans ce réglage
  if (!l || !r) return l || r;
  return mergeLists(cleanSupports(base) || [], l, r, (s) => s.id);
}

// --- Couleurs ---
const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
const cache = new Map();
function look(colors) {
  const all = [...new Set(colors.map((c) => c.toLowerCase()))].slice(0, 2);
  const key = all.join();
  if (!cache.has(key)) {
    const worst = (text) => Math.min(...all.map((c) => contrast(c, text)));
    cache.set(key, { bg: all[1] ? `linear-gradient(105deg, ${all[0]} 50%, ${all[1]} 50%)` : all[0], fg: worst("#ffffff") >= worst(DARK) ? "#ffffff" : DARK });
  }
  return cache.get(key);
}
// « Xbox Series » prend la couleur de « Xbox » s'il n'a pas la sienne
function colorOf(name) {
  const id = idOf(name);
  const hit = findSupport(name) || list.filter((s) => id.startsWith(`${s.id} `)).sort((a, b) => b.id.length - a.id.length)[0];
  return hit ? hit.color : GREY;
}
// « PS4/PS5 » : les deux couleurs, côte à côte si elles sont différentes
export const supportLook = (name) => (name ? look(findSupport(name) ? [colorOf(name)] : String(name).split("/").map(colorOf)) : null);

export function supportRank(name) {
  const at = String(name).split("/").map((n) => list.findIndex((s) => s.id === idOf(n))).filter((i) => i >= 0);
  return at.length ? Math.min(...at) : 999;
}
