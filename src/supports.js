// Les supports (consoles, boutiques, PC…) : leur nom et leur couleur, au choix de l'utilisateur
import { useSyncExternalStore } from "react";
import { mergeLists } from "./sync.js";

const GREY = "#6B6F76";
const DARK = "#1B1B1F";
const START = [
  ["PS5", "#1F69E0"], ["PS4", "#1F69E0"], ["Switch 2", "#D92B34"], ["Switch", "#D92B34"], ["3DS", "#3DD6D0"], ["DS", "#FFD23F"],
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
const make = (name, color, menu) => ({ id: idOf(name), name: String(name).trim(), color, ...(typeof menu === "boolean" ? { menu } : {}) });
const starting = () => START.map(([name, color]) => make(name, color));

export function cleanSupports(data) {
  if (!Array.isArray(data)) return undefined;
  const seen = new Set();
  return data
    .filter((s) => s && idOf(s.name || "") && !seen.has(idOf(s.name)) && seen.add(idOf(s.name)))
    .map((s) => make(s.name, /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : GREY, s.menu));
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
export const withSupport = (name, from = list, color) => (!idOf(name) || findSupport(name, from) ? from : [...from, make(name, color || free(from))]);
export const withColor = (id, color) => list.map((s) => (s.id === id ? { ...s, color } : s));
export const withoutSupport = (id) => list.filter((s) => s.id !== id);
export const withStartColors = () => {
  const first = starting();
  // L'ordre choisi reste ; un support de départ retiré revient à la fin
  return [...list.map((s) => ({ ...s, color: (first.find((x) => x.id === s.id) || s).color })), ...first.filter((s) => !findSupport(s.name))];
};

// --- Menu de Collection : barre latérale sur ordinateur, filtres sur téléphone ---
// familyOf range PS4 et PS5 sous « PS4/PS5 » : ils se montrent et se cachent ensemble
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

// --- Ordre : une famille (PS4 et PS5) reste toujours groupée ---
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
export const groupLook = (name) => (name === "Switch" && findSupport("Switch 2") && findSupport("Switch") ? look([colorOf("Switch"), colorOf("Switch 2")]) : supportLook(name));

export function supportRank(name) {
  const at = String(name).split("/").map((n) => list.findIndex((s) => s.id === idOf(n))).filter((i) => i >= 0);
  return at.length ? Math.min(...at) : 999;
}
