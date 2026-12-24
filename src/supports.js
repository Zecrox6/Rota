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
const make = (name, color) => ({ id: idOf(name), name: String(name).trim(), color });
const starting = () => START.map(([name, color]) => make(name, color));

export function cleanSupports(data) {
  if (!Array.isArray(data)) return undefined;
  const seen = new Set();
  return data
    .filter((s) => s && idOf(s.name || "") && !seen.has(idOf(s.name)) && seen.add(idOf(s.name)))
    .map((s) => make(s.name, /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : GREY));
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
  return [...first.map((s) => ({ ...s, name: (findSupport(s.name) || s).name })), ...list.filter((s) => !first.some((x) => x.id === s.id))];
};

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
