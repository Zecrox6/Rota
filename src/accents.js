// Couleur de l'app : 21 teintes prêtes, ou n'importe laquelle, déclinée en quatre tons lisibles sur fond sombre
const DARKEST_TEXT_BG = "#3C3C41"; // le gris le plus clair sur lequel la couleur sert de texte

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const rgb = (hex) => [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16) / 255));

// OKLCH : clarté, intensité et teinte telles que l'œil les perçoit
function toLch(hex) {
  const [r, g, b] = rgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
function fromLch(L, C, h) {
  // Trop intense pour l'écran : on adoucit jusqu'à une couleur affichable
  for (let c = C; ; c -= 0.004) {
    const A = Math.max(0, c) * Math.cos(h);
    const B = Math.max(0, c) * Math.sin(h);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
    const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
    const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    const out = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || out.every((v) => v >= -0.001 && v <= 1.001)) {
      return `#${out.map((v) => Math.round(255 * toSrgb(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
    }
  }
}
const light = (hex) => rgb(hex).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

export function tonesOf(hex) {
  const [L, C, h] = toLch(hex);
  let primary = hex.toUpperCase();
  for (let l = L; contrast(primary, DARKEST_TEXT_BG) < 4.5 && l < 1; l += 0.01) primary = fromLch(l, C, h);
  return {
    primary,
    onPrimary: fromLch(0.24, Math.min(C, 0.09), h),
    primaryContainer: fromLch(0.41, Math.min(C, 0.13), h),
    onPrimaryContainer: fromLch(0.93, Math.min(C, 0.045), h),
  };
}

const made = (key, label, hex) => ({ key, label, ...tonesOf(hex) });
// Trois rangées de sept : douces, vives, puis les autres
export const ACCENTS = [
  { key: "corail", label: "Corail", primary: "#FFB4A8", onPrimary: "#5C0F00", primaryContainer: "#7D2C1B", onPrimaryContainer: "#FFDAD3" },
  { key: "peche", label: "Pêche", primary: "#FFB68A", onPrimary: "#4A1A00", primaryContainer: "#74401C", onPrimaryContainer: "#FFDBCA" },
  { key: "ambre", label: "Ambre", primary: "#FFD873", onPrimary: "#402D00", primaryContainer: "#5C4200", onPrimaryContainer: "#FFE08A" },
  { key: "vert", label: "Vert", primary: "#8FD99F", onPrimary: "#00390F", primaryContainer: "#1E5128", onPrimaryContainer: "#ADEBB3" },
  { key: "turquoise", label: "Turquoise", primary: "#7DDBD3", onPrimary: "#003733", primaryContainer: "#1E4F4A", onPrimaryContainer: "#9EEFE6" },
  { key: "bleu", label: "Bleu", primary: "#A9C7FF", onPrimary: "#00315C", primaryContainer: "#1D4E8F", onPrimaryContainer: "#D6E3FF" },
  { key: "violet", label: "Violet", primary: "#D0BCFF", onPrimary: "#381E72", primaryContainer: "#4F378B", onPrimaryContainer: "#EADDFF" },
  made("rouge", "Rouge", "#FF7A76"),
  made("orange", "Orange", "#FF9540"),
  made("jaune", "Jaune", "#FFC91F"),
  made("citron", "Citron vert", "#A6D93B"),
  made("cyan", "Cyan", "#3CCBE6"),
  made("azur", "Azur", "#6BA6FF"),
  made("indigo", "Indigo", "#AC8CFF"),
  { key: "rose", label: "Rose", primary: "#FFAEDA", onPrimary: "#5C0038", primaryContainer: "#7D2959", onPrimaryContainer: "#FFD8EA" },
  made("fuchsia", "Fuchsia", "#FF78BE"),
  made("prune", "Prune", "#E39BFF"),
  made("menthe", "Menthe", "#A8EBC8"),
  made("sable", "Sable", "#D9C2A0"),
  made("ardoise", "Ardoise", "#A9BBD0"),
  { key: "gris", label: "Gris", primary: "#E2E2E2", onPrimary: "#2E2E2E", primaryContainer: "#4A4A4A", onPrimaryContainer: "#F2F2F2" },
];
export const START_ACCENT = "violet";

// Clé d'une teinte prête, ou « #rrggbb » pour une couleur libre
export const isAccent = (key) => /^#[0-9a-f]{6}$/i.test(key || "") || ACCENTS.some((a) => a.key === key);
export function accentOf(key) {
  const ready = ACCENTS.find((a) => a.key === key);
  if (ready) return ready;
  return isAccent(key) ? { key, label: "Ta couleur", ...tonesOf(key) } : ACCENTS.find((a) => a.key === START_ACCENT);
}
