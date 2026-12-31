// Steam range ses affiches récentes sous des adresses codées, impossibles à deviner, et son catalogue ne se lit pas depuis un navigateur.
// Avant chaque mise en ligne, on relève donc celles des jeux les plus joués dans public/affiches.json.
// Si Steam ne répond pas, le fichier déjà là reste en place : l'app marche quand même, avec moins d'images HD.
import { readFileSync, writeFileSync } from "node:fs";
import { nameKey, looseKey } from "../src/names.js";

const OUT = new URL("../public/affiches.json", import.meta.url);
const WANTED = Number(process.env.GAMES || 9000);
const SIZE = 500;

async function page(start) {
  const ask = {
    query: { start, count: SIZE, sort: 11, filters: { type_filters: { include_games: true } } }, // 11 : les plus joués d'abord
    context: { language: "english", country_code: "FR" },
    data_request: { include_assets: true },
  };
  const url = `https://api.steampowered.com/IStoreQueryService/Query/v1/?input_json=${encodeURIComponent(JSON.stringify(ask))}`;
  for (let turn = 0; ; turn++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`refus ${res.status}`);
      return ((await res.json()).response || {}).store_items || [];
    } catch (e) {
      if (turn >= 3) throw e;
      await new Promise((r) => setTimeout(r, 3000 * 2 ** turn));
    }
  }
}

// On ne garde que ce qui ne se devine pas : l'affiche et la grande image rangées sous un code
const coded = (path, usual) => (path && path !== usual ? path.replace(/\.jpg$/, "") : 0);
export function pack(items, table = { names: {}, loose: {}, apps: {} }) {
  for (const it of items) {
    const a = it.assets;
    if (!it.appid || !it.name || !a || (it.content_descriptorids || []).some((x) => x === 3 || x === 4)) continue; // 3 et 4 : jeux pour adultes
    const poster = coded(a.library_capsule_2x, "library_600x900_2x.jpg");
    const hero = coded(a.library_hero_2x || a.library_hero, "library_hero_2x.jpg");
    if (poster || hero) table.apps[it.appid] = hero ? [poster, hero] : [poster];
    const key = nameKey(it.name);
    const loose = looseKey(it.name);
    if (key && !(key in table.names)) table.names[key] = it.appid; // le plus joué garde le nom
    if (loose && loose !== key && !(loose in table.loose)) table.loose[loose] = it.appid;
  }
  return table;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  try {
    const table = pack([]);
    for (let start = 0; start < WANTED; ) {
      const items = await page(start);
      if (!items.length) break;
      pack(items, table);
      start += items.length; // Steam peut en rendre moins que demandé
    }
    const n = Object.keys(table.names).length;
    if (n < 1000) throw new Error(`seulement ${n} jeux`);
    for (const k in table.loose) if (k in table.names) delete table.loose[k];
    writeFileSync(OUT, JSON.stringify(table));
    console.log(`${n} jeux, ${Object.keys(table.apps).length} adresses codées`);
  } catch (e) {
    console.log(`Affiches Steam : ${e.message}. On garde le fichier d'avant (${readFileSync(OUT).length} octets).`);
  }
}
