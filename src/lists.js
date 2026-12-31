// Listes créées à la main dans le Journal (« Backlog PS5 », « À deux »…), dans l'ordre choisi
import { keyOf } from "./journal.js";
import { mergeLists } from "./sync.js";

const newId = () => Math.random().toString(36).slice(2, 10);
const STATUSES = ["todo", "playing", "paused", "done", "dropped"];
const text = (v) => String(v || "").trim();

export function cleanLists(data) {
  if (!Array.isArray(data)) return undefined;
  const seen = new Set();
  return data
    .filter((l) => l && text(l.name))
    .map((l) => ({
      ...l,
      id: text(l.id) || newId(),
      name: text(l.name),
      items: (Array.isArray(l.items) ? l.items : [])
        .filter((x) => x && text(x.name))
        .map((x) => ({ ...x, id: text(x.id) || newId(), name: text(x.name), console: text(x.console) || undefined, cover: text(x.cover) || undefined, status: STATUSES.includes(x.status) ? x.status : undefined })),
    }))
    .filter((l) => !seen.has(l.id) && seen.add(l.id));
}

export const withList = (lists, name) => {
  const made = { id: newId(), name: text(name), items: [] };
  return [[...lists, made], made.id];
};
const change = (lists, id, f) => lists.map((l) => (l.id === id ? f(l) : l));
export const withListName = (lists, id, name) => change(lists, id, (l) => ({ ...l, name: text(name) }));
export const withItems = (lists, id, items) =>
  change(lists, id, (l) => {
    const have = new Set(l.items.map((x) => keyOf(x.name)));
    const added = items.filter((x) => text(x.name) && !have.has(keyOf(x.name)) && have.add(keyOf(x.name)));
    return added.length ? { ...l, items: [...l.items, ...added.map((x) => ({ id: newId(), name: text(x.name), console: x.console || undefined, cover: x.cover || undefined }))] } : l;
  });
export const withItem = (lists, id, itemId, patch) => change(lists, id, (l) => ({ ...l, items: l.items.map((x) => (x.id === itemId ? { ...x, ...patch } : x)) }));
export const withoutItem = (lists, id, itemId) => change(lists, id, (l) => ({ ...l, items: l.items.filter((x) => x.id !== itemId) }));
export const withOrder = (lists, id, ids) => change(lists, id, (l) => ({ ...l, items: ids.map((k) => l.items.find((x) => x.id === k)).filter(Boolean) }));

export function mergeMyLists(base, local, remote) {
  const l = cleanLists(local) || [];
  const r = cleanLists(remote); // absent si l'autre appareil a une version sans listes
  return r ? mergeLists(cleanLists(base) || [], l, r, (x) => x.name.toLowerCase(), { field: "items", keyOf: (x) => keyOf(x.name) }) : l;
}
