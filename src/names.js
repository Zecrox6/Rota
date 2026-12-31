// Noms de jeux ramenés à l'essentiel, pour comparer ceux de Wikipédia, de Steam et des boîtes
export const nameKey = (t) =>
  String(t)
    .replace(/\([^)]*\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’™®©]/g, "")
    .toLowerCase()
    .replace(/colours/g, "colors")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|le|la|les|l)\b/g, " ")
    .replace(/ +/g, " ")
    .trim();

// Sans le nom de l'édition : « Control Ultimate Edition » et « Control » sont le même jeu
export const looseKey = (t) => {
  const key = nameKey(t);
  return (
    key
      .replace(/\b(hd )?(remastered|remaster|intergrade)\b.*$/, "")
      .replace(/\b(definitive|ultimate|complete|enhanced|legendary|deluxe|gold|royal|special|anniversary|goty|standard|game of year|final|premium|digital)( \w+)? (edition|cut)\b.*$/, "")
      .replace(/\b(goty|directors cut|edition)$/, "")
      .trim() || key
  );
};
