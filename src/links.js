// Lien entre la collection (ce qu'on possède) et les licences (ce qu'on veut finir)
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16 };

// Gardé en mémoire : les mêmes noms reviennent à chaque coche et à chaque recherche
const seenForms = new Map();
export function searchForms(text) {
  const known = seenForms.get(text);
  if (known) return known;
  if (seenForms.size > 4000) seenForms.clear();
  const forms = Object.freeze(makeForms(text));
  seenForms.set(text, forms);
  return forms;
}
function makeForms(text) {
  const plain = String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const words = plain ? plain.split(" ") : [];
  const digits = words.map((w) => String(ROMAN[w] || w));
  return { plain, digits: digits.join(" "), initials: digits.map((w) => (/^\d/.test(w) ? w : w[0])).join("") };
}

// Mots qui ne changent pas le jeu dont on parle (articles, éditions)
const NEUTRAL = new Set(
  "the of and a an le la les de du des et for nintendo 3ds edition definitive ultimate remastered remaster hd plus complete goty royal deluxe enhanced directors cut special se zodiac age double pack 1".split(" ")
);
const ALIAS = { colours: "colors", gta: "grand theft auto", ff: "final fantasy", mgs: "metal gear solid", kh: "kingdom hearts", rdr: "red dead redemption" };

// Compilations : posséder la première ligne, c'est posséder les jeux qui suivent
const COMPILATIONS = [
  [/grand theft auto.*trilogy/, "GTA III", "GTA Vice City", "GTA San Andreas"],
  [/kingdom hearts hd 1 5 2 5/, "Kingdom Hearts", "Kingdom Hearts Chain of Memories", "Kingdom Hearts Re Chain of Memories", "Kingdom Hearts II", "Kingdom Hearts Birth by Sleep", "Kingdom Hearts 358/2 Days", "Kingdom Hearts Re coded"],
  [/kingdom hearts hd 2 8/, "Kingdom Hearts Dream Drop Distance", "Kingdom Hearts 3D Dream Drop Distance", "Kingdom Hearts 0.2 Birth by Sleep"],
  [/metal gear solid.*master collection vol 1/, "Metal Gear", "Metal Gear 2 Solid Snake", "Metal Gear Solid", "Metal Gear Solid 2 Sons of Liberty", "Metal Gear Solid 2", "Metal Gear Solid 3 Snake Eater", "Metal Gear Solid 3"],
  [/uncharted.*nathan drake/, "Uncharted Drakes Fortune", "Uncharted 2 Among Thieves", "Uncharted 2", "Uncharted 3 Drakes Deception", "Uncharted 3", "Uncharted"],
  [/uncharted.*legacy of thieves/, "Uncharted 4 A Thiefs End", "Uncharted 4", "Uncharted The Lost Legacy"],
  [/yakuza remastered/, "Yakuza 3", "Yakuza 4", "Yakuza 5"],
  [/tomb raider (i iii|1 3)/, "Tomb Raider", "Tomb Raider 2", "Tomb Raider 3"],
  [/final fantasy x x 2/, "Final Fantasy X", "Final Fantasy X-2"],
  [/inside limbo/, "Inside", "Limbo"],
  [/batman return to arkham/, "Batman Arkham Asylum", "Batman Arkham City"],
  [/sonic origins/, "Sonic the Hedgehog", "Sonic the Hedgehog 2", "Sonic the Hedgehog 3 & Knuckles", "Sonic the Hedgehog 3", "Sonic CD"],
  [/sonic x shadow generations/, "Sonic Generations", "Shadow Generations"],
];

function core(text) {
  const all = searchForms(text)
    .digits.split(" ")
    .flatMap((w) => {
      const m = w.match(/^([a-z]+)(\d+)$/); // « gta5 » = « gta 5 »
      return m && ALIAS[m[1]] ? [ALIAS[m[1]], m[2]] : [ALIAS[w] || w];
    })
    .join(" ")
    .split(" ")
    .filter(Boolean);
  return new Set(all.filter((w) => !NEUTRAL.has(w)));
}
const numbers = (set) => [...set].filter((w) => /^\d+$/.test(w)).sort().join();

// « Titre français (English title) » compte pour les deux noms
function titlesOf(name) {
  const inside = [...String(name).matchAll(/\(([^)]*[a-z][^)]*)\)/gi)].map((m) => m[1]);
  const plain = searchForms(name).plain;
  const content = COMPILATIONS.filter(([re]) => re.test(plain)).flatMap(([, ...games]) => games);
  return [name, ...(inside.length ? [String(name).replace(/\([^)]*\)/g, ""), ...inside] : []), ...content];
}

export function indexCollection(collection) {
  return collection.map((g) => ({
    g,
    titles: titlesOf(g.name).map((t) => {
      const words = core(t);
      return { words, numbers: numbers(words), initials: searchForms(t).initials };
    }),
  }));
}

// Le jeu d'une licence correspond si, hors nom de la licence et édition, il reste les mêmes mots
export function ownedCopies(index, licence, name) {
  const L = core(licence);
  const G = core(name);
  if (!G.size) core(`${licence} ${name}`).forEach((w) => G.add(w));
  if (!G.size) return [];
  const n = numbers(G);
  const short = searchForms(name).digits.replace(/ /g, "");
  const isShort = short.length >= 3 && short.length <= 6 && /^[a-z]+\d+$/.test(short);
  return index
    .filter(({ titles }) =>
      titles.some(({ words: C, numbers: cn, initials }) => {
        if (isShort && initials === short) return true;
        if (cn !== n) return false;
        let shared = false;
        for (const w of G) {
          if (C.has(w)) shared = true;
          else if (!L.has(w)) return false;
        }
        for (const w of C) if (!G.has(w) && !L.has(w)) return false;
        return shared;
      })
    )
    .map((x) => x.g);
}

// want : format à acheter. S'il est le même que celui du jeu, c'est qu'on ne l'a pas encore du tout
export const notOwned = (g) => !!g.want && g.want === g.format;

// games : pour chaque jeu des licences, { state: "owned", consoles } ou { state: "missing" }
// linked : pour chaque jeu de la collection, les jeux de licences qui lui correspondent
// statuses : statut de chaque jeu de la collection (todo, playing, paused, done)
export function linkAll(franchises, collection, isGame) {
  const index = indexCollection(collection);
  const games = new Map();
  const linked = new Map();
  const covers = new Map(); // jaquette d'un jeu de licence, reprise de la collection
  const twins = new Map(); // et le jeu de la collection d'où elle vient
  for (const f of franchises) {
    for (const g of f.games) {
      if (!isGame(g)) continue;
      const copies = ownedCopies(index, f.name, g.name);
      copies.forEach((c) => linked.set(c.id, [...(linked.get(c.id) || []), { fid: f.id, gid: g.id, status: g.status || "todo" }]));
      const mine = copies.filter((c) => !notOwned(c));
      const shown = [...mine, ...copies].find((c) => c.cover && c.cover !== "none" && c.cover !== "?");
      if (shown) covers.set(g.id, shown.cover), twins.set(g.id, shown);
      if (g.own === "no") games.set(g.id, { state: "missing" });
      else if (mine.length) games.set(g.id, { state: "owned", consoles: [...new Set(mine.map((c) => c.console).filter(Boolean))] });
      else if (g.own === "yes") games.set(g.id, { state: "owned", consoles: [] });
      else games.set(g.id, { state: "missing" });
    }
  }
  const statuses = new Map(collection.map((c) => [c.id, statusOf(c, linked.get(c.id))]));
  return { games, linked, statuses, covers, twins };
}

// Nom complet d'un jeu de licence, pour le chercher : « DMC5 » ou « 5 » dans Devil May Cry s'écrit « Devil May Cry 5 »
export function fullName(licence, name) {
  const L = searchForms(licence);
  const G = searchForms(name);
  if (G.plain.includes(L.plain)) return name;
  const short = name.match(/^([a-z]{2,5})\s*[-:]?\s*(\d.*)$/i) || name.match(/^([a-z]{2,5})\s+(.+)$/i);
  if (short && short[1].toLowerCase() === L.initials) return `${licence} ${short[2]}`;
  const own = new Set(L.plain.split(" ").filter((w) => w.length > 3 && !NEUTRAL.has(w)));
  return G.plain.split(" ").some((w) => own.has(w)) ? name : `${licence} ${name}`;
}

// L'avancement d'une compilation vient de ses jeux
export function statusOfParts(parts) {
  if (!parts.length) return "todo";
  if (parts.every((s) => s === "done")) return "done";
  if (parts.every((s) => s === "done" || s === "dropped")) return "dropped";
  return ["playing", "paused"].find((s) => parts.includes(s)) || "todo";
}

// Relié à une licence, un jeu suit la licence ; sinon il a son propre avancement
const statusOf = (c, links = []) => (links.length ? statusOfParts(links.map((x) => x.status)) : c.status || "todo");

// Premiers mots trop vagues pour former une licence à eux seuls
const VAGUE = new Set("a the la le les super star team new marvels lego dragon final grand god red cat death metal kingdom planet".split(" "));

export function suggestSeries(collection, existing) {
  const items = collection.map((g) => ({ g, words: searchForms(g.name).plain.split(" ").filter(Boolean) }));
  const byPrefix = (list, n) => {
    const m = new Map();
    for (const x of list) {
      if (x.words.length < n || (n === 1 && /^\d+$/.test(x.words[0]))) continue;
      const k = x.words.slice(0, n).join(" ");
      m.set(k, [...(m.get(k) || []), x]);
    }
    return [...m].filter(([, v]) => v.length > 1);
  };
  const found = [];
  const explore = (prefix, list) => {
    const n = prefix.split(" ").length;
    const next = byPrefix(list, n + 1);
    const whole = next.find(([, v]) => v.length === list.length);
    if (whole && !/^(\d+|[ivx]+)$/.test(whole[1][0].words[n])) return explore(whole[0], whole[1]);
    const vague = n === 1 ? VAGUE.has(prefix) : prefix.split(" ").every((w) => NEUTRAL.has(w) || VAGUE.has(w));
    if (vague) next.forEach(([k, v]) => explore(k, v));
    else found.push([prefix, list]);
  };
  byPrefix(items, 1).forEach(([k, v]) => explore(k, v));

  const have = new Set(existing.map((f) => searchForms(f.name).plain));
  return found
    .filter(([prefix]) => prefix.length > 2 && !have.has(prefix))
    .map(([prefix, list]) => {
      // Aussi les jeux où le nom est au milieu : « Team Sonic Racing », « Crisis Core : Final Fantasy VII »
      const games = items.filter((x) => ` ${x.words.join(" ")} `.includes(` ${prefix} `)).map((x) => x.g);
      const n = prefix.split(" ").length;
      const label = list[0].g.name.split(/[\s:]+/).filter(Boolean).slice(0, n).join(" ");
      return { key: prefix, name: label, games: games.sort((a, b) => a.name.localeCompare(b.name, "fr", { numeric: true })) };
    })
    .sort((a, b) => b.games.length - a.games.length || a.name.localeCompare(b.name, "fr"));
}
