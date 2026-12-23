import { useState, useEffect, useLayoutEffect, useRef, useMemo, useDeferredValue, useContext, createContext, memo, Children } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  X,
  ChevronDown,
  Trash2,
  ExternalLink,
  Link2,
  Gamepad2,
  BookOpen,
  Clapperboard,
  Search,
  Pencil,
  Settings,
  ArrowLeft,
  Download,
  Upload,
  Dices,
  Dice1,
  Dice2,
  Dice3,
  Dice4,
  Dice5,
  Dice6,
  Copy,
  Pause,
  Play,
  Check,
  Sparkles,
  RotateCcw,
  SlidersHorizontal,
  StickyNote,
  AlertCircle,
  Palette,
  LayoutList,
  Vibrate,
  BellRing,
  Hand,
  Info,
  Eraser,
  ChevronRight,
  Disc3,
  CloudDownload,
  Library,
  ListChecks,
  RefreshCw,
  Unplug,
  KeyRound,
  LayoutGrid,
  List,
  ImageOff,
  ImagePlus,
  ShoppingBag,
  PanelClose,
  PanelOpen,
} from "./icons.jsx";
import { systemColors } from "./dynamic.js";
import { searchForms, linkAll, suggestSeries, indexCollection, ownedCopies } from "./links.js";
import { TOKEN_URL, createMerger, syncOnce } from "./sync.js";
import { useCover, loadCovers, searchCovers, findCover, coverFromFile } from "./covers.js";

const LOGO_DATA_URI = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAODUlEQVR4nO2ce5BUVX7HP+fce7unZ3oewAALmIWxkLciuKtxCLMEpMA82MiWu6VrMPnTVG1FU4pahdYukaIAExJN8pe1uiSutS5JdDFhVx1kR17qhIe8FBhnVVhwZJhXTz/vPSd/3L7NAN3DDHT3Bb3fqp6puXP63nN/3/P7/c7vd37nCEATwDdIvzvwdUdAgM8ICPAZAQE+IyDAZwQE+IyAAJ8REOAzAgJ8RkCAzwgI8BkBAT4jIMBnBAT4jIAAnxEQ4DMCAnxGQIDPCAjwGabfHRguhBAX/Pagtb7g9/UCwTW+KC+EQEqJEAKlFEqpwdsjkVKi0WitrnlCrkkCPKEDOI5zwf8sy2LEiBHU1NQQDocBSCQS9PX1EevvJhHPXNBeCgMEWeKuuVe99ggwDOMCoY8ZM4bGxkbmzZvHnDlzaGhooL6+nqqqKgzDAEBpm1hfnMOtZ9i7+wT7Dxzg0Me7+Kj9Pbr7vszdS0oDpZxLnuknrhkCBgreNE2WLl3KihUrWLRoESNHjsz/JQ0I6O+Gvb+x6T4tME0D0wSl4GzPaQ6d2M721p/z/qGtOeFLYaD0tUGE7wR45sZxHKSUrFixgocffpjZs2fn2jiOg9YaIUTuk/02qbjmnf9I0HNWEYq4TlhrjUBgmmEqQiE0cOKz/+P13z5P83v/jtYqqw3+myVfCZBS5gS2YMEC1q1bx+233w64NltrnXPAF0MrEBI+fCfNkZ0ZItWCi62Le2/XaVeEo4RMwaG2Xbz4qyc5eLwFACFkro0f8I0Az+SYpsmaNWtYuXIl4I72gU54MGgFb72YoO+cxjBhsAmP0gqtFVUVNSht85/N/8CmLatwlO2rSfKFAE/448eP55VXXqGpqSk34j3HOhRkkpo3f5okFdcIgyG9iVIuwbXRKK1H32H9Sz/kXM9p3xx02SNhT/jTp09nx44dNDU1kclkkFIOS/gARkhghd2Rf6mRyg8pDYSQnOvtYc7UP2bDw7/lhrFTUcpByuE9vxgoKwGe8KdNm8a2bdtoaGjAtm0syxrWfbTWKEcjhGL0NwXppEIM801Mw6In1sO4+sms/dFbTBgzxSVBlJeEspkgKSVKKcaNG8fu3buZOHEijuMMedR7UbAQ4oLv6Ay89TOb7rNpDMudLUlh5HXc+eA4NlWRan5/9gSPbWyiq/cLhBBlc8xlIcBzqlJKtm/fTmNjI7ZtY5qXT0Xl8w1aa7q6uojFYkgpyMQraNsVxYlHkBKSqQypTBIpBGIIquE4GWqitez9aBur/mWJm8ZQCl2GsVmWZJw3z1+/fj2NjY1kMpkhmZ2BGvL555+zdetWmpubOXjwIGfOnCEejwMQra5kdP03GF01k9mTF3HbjKWMHz2JdMYhme7HkIO/ppE1R9+esZAf/umP2bRlFVIa6DI45ZJrgGf358+fT0tLC7ZtYxiDmwgvgSaE4NixY2zYsIFXX32V3t7eIT0zWlnH/Dn38hcLH6Fh/HT6+vtz9xsMWisqwhU8+o/zOdq+pywzo5IT4Jme1tZWZs+efVm7r5TKxQDr1q3jmWeeIRaLAW6KwgvcLs5yusIV2Xu4QouEo9x391N8b9GjZOw0tmMjBzFJSjlUVlRxpH0PK/+p6YJArlQo6SzINE2UUjzwwAPDEn4sFuOee+7hiSeeIBaLYZomQghs28ZxnJxfGPhxnbSTm+cb0iSRivHT1x5nzQvfw3HSWKaFGkSgUhr0J2PcclMjTXO/j9bqsubralFSDRBCYJomBw8eZMqUKbnUQj54gkwkEixdupQdO3ZgWRa2bV9xTt91/iaOk2HW5CZWP/QGUpg42dlUPiitiIQitJ06wCPP3oFSTknXFEqmAYZhoLVmyZIlTJ069QLTcjG8ESyl5L777ssJP5PJXNXLa61xnAymYXHoRAvrf/aXhEJhBhtzUkgSqTg3fXMOt05dmB00pYsNSh6IPfjgg3lt9kAopTAMg7Vr17Jly5ac8IsFO0vCng9f55dvbaC6Koqj7ILtNRopBAtvX1G0PhRCSUyQG8hoRo0aRVtbG7W1tbl08sXwgqu2tjZmzZqFbds5G1/sPgkklhXm+cf3Ma6+gXQmlTdO0GhMadEb7+Rv1sykL96Ve6dioyQa4JmaefPmUVtbm8tw5oNHzOrVq0mlUiV7Ue85qXSczW+vJxwq7JAFgoydor5uHNMa/tC9NtxcxxBRkrt6wp4/f/6g5sczPSdPnmTz5s0IIS5ZAy4mlHYHwrt7f8Gpjk8JW5GCfXO1AGbcOA9wSSkFSkKAV7kwd+7ci1aw8rd77bXXSCQSOcddKrhaIEmkYrQe2UpF2Cq4DiAQ2A40TLg1+93SxANFJ8ArH7Esi4aGhty1Qm0B3nzzzSEnz666f7gB24Fjzdk0duG+2Y5i7KhJGNLMmqvi97Fks6ARI0ZQX18P5CfAS7DZts3hw4dzU9FSwxWk5tPTh4knE4NMMQWOsqmpHEW0ss69UoIxUhINAKipqaGysvKy7Ts7O+no6ADKVdXmPqO77wyxeBeGNPM+VwjQ2iEcrqKyosa7WvTelEwDwuFwLu1QSAMA+vv7SSaTperGpcjKOpVOkEz3ZzUgH/HubMyQJpZVkb1SfJSMgKGOZsMwhrQAX2xcLjj0IEo2/3FRsjdPpVK5KWV+FXdfKxqNEolEStWNS5GVZjgUoSJclc2c5hOxGzc4yiZtp7JXio+iE+AJu6+vj/5sHn4w1NXVMXbsWODy+friwH1GXfUYopEROCp/kKi1G3yl0nHiSW8d4jqJhAG6urro7OwECmuAl56eNWvWkGuBrhbueoBg4rhZVEUqUQVzQhpDWvT2d9If73avlEAFSqIBUkoymQzt7e25a4XaAixevLiMZeQa0Myessid6RQY1VprTEPSca4d28lkUxHXiQZ4I3nfvn2DOjuv3bJly6isrBw0Z1QMCCHcfH84yrdm/gnJVKZgGYpGYxrwyakDbl+vp1yQJ/CWlpZBUxFSSmzbrZD7wfd/MOzKuOFCCjfV8Udz7uWGMZNIZRKFo3QEjoIjn+wECmvKVfepFDf1ItqdO3fS09OTN8fj/WmargCe/vEqKsIVKJU/bX218LKs4VAl9y5+nFQ6U3BUazSmGeZs9xmOtu/O9vc6yQXB+TRDZ2cnzc3N2ZUpZ8D/vUgTer6EL36XZsLoG/n7NT9BKQfTKP46rJvPcbj/7qeZNH4qyXSiYIpZKYdIOMSHx7fR13/OLVEpkY8qeV3QCy+8wPLly3Oj2hP+yY9sjuzMEOtyywylmWbhtJUsaGxh+67/wTQsbKc4q2Leve64eRn33vUYff2xQRfbBQKlNc3vbyrK8wdDyRflDcNg//79zJgxA+UoDNOgbZ9N6/+mMCyBYbmdcBwFykCYaZ7+tz/jcNsODMNCqWIvylsF5/7wFVqUB3LZzrVr17rOWEKsS3NgW5pQhcAMAdrVCiklwnQwjQirH3qDO2/5Lo6TyeVjhuMXvLIUb1G+8dZ7+MlDWzCMMLayL1MUprAsg/9qfhbHsUterFuWwiwhBO+/9wFzb5vDwZYkR3Y4hKsE+dZClFaYhollWmx+ewOv/HoNyVQsey9XGO6I1Od7LtwfnmBzhVkVUe5f+hTLh1mYdfR37/HYRm81r7Qp8rKVJt55ZyO7du1kz68SfHZYEYoICr2bp/LVVVW0nzrCf2/byLv7fkl/omdIz4xG6pg/d2BpYoyBBBXCV7I0Ec6TsPG59SxvfIyWN7qJ1oYKEuDBUTYVoSpClsGpjk/Ye/Q37D+2jU9PH6a77wtSabc4NxyqZET1WCaOn8XsKQu5bfoSJoxuIDXE4lxwS1dG1tayacsaNr2xqmw7Zspanm5Ygpeee5uR6e/QF+/BMC5fIa21QmlN2IpQETJRGuLJOP2JbpJpd2RXhKqIVtYRCVciBSTTwytPt50MtdFa9h5tZtW/Li1reXrZNmi4uxE19aPG8Owj7zK6ZjLxVN+Qay+11m5VAwIpDQxp5hZTlFI4ynZnLFzpBo3jPLqxie7ejq/eBg0PnlrfMGYqa//2bUbWTCCe6B2SJlyMnCMGhmLf88F2MkQjtZzt/pwnn7+LUx3Hyr5jsqxLUd5GuJMdH/Pkc4s509lGdbT2igIukTUv7ufKhF8breX3X358Xviy/NtVfdmm6mnCyNrxPP5XL3Pb9AX0xGIlL4QFb5uqpDZaxQdHmln/0gN09Z7xbZuqbxu1vRc2DJMH/3wNyxf+HVKY9Cd7EUIWPf178Ubtzc0b2LTlqdzOyK/VRu3cwwccE3DzTd/hr7+7lpk33knG1rng60pNDFx6VIFlCg617eTF15/k0Il38XzH1/KogoFdcLewuqbhrjtWsGzBj5j8B3MRQDKdxrZTaNwDOLytSCIb/brQ2fR2dscMlx7WcfyzVl7f/s9se//lnKn72h/WMRADzYAhTb49824WfOt+br5pAaNqv4GU4DhgOw6Osi+YpwsEQkoMaWIaBobhHlfT2XOaD49v550PXqb1yK8HHFcjB92qVE5cMwR4uNgZ1lWPYdqkO5h+4zwaJtzC2JGTqK4aRdiqRErTzaQqm1Smn97+TjrOfUr7qQMcbd/F0fY99AQHNl0JzldIXCww07SIRkYQqagmZLpHlmXsFPFkH7FEF7YdHFlWVOTm+4jcTGbw9u4MKji0r2Q474DPu2D3p+eIrydchwR8tRCcnOszAgJ8RkCAzwgI8BkBAT4jIMBnBAT4jIAAnxEQ4DMCAnxGQIDPCAjwGQEBPiMgwGcEBPiMgACfERDgMwICfEZAgM/4f3tdB9769XdWAAAAAElFTkSuQmCC";

// Sur Mac, Rota prend la police et les gris du système ; ailleurs, le style Pixel
const MAC = typeof navigator !== "undefined" && /Macintosh/.test(navigator.userAgent) && !navigator.maxTouchPoints;
const FONT = MAC
  ? "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
  : "'Google Sans Flex Variable', 'Google Sans Flex', 'Google Sans', 'Roboto', system-ui, -apple-system, sans-serif";

// Grand écran avec souris : barre latérale au lieu de la barre flottante
const DESKTOP_QUERY = "(min-width: 880px) and (hover: hover) and (pointer: fine)";
const Desktop = createContext(false);
function useDesktopLayout() {
  const [on, setOn] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const q = window.matchMedia(DESKTOP_QUERY);
    const f = () => setOn(q.matches);
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  return on;
}
const SIDEBAR_W = 232;
const RAIL_W = 64; // barre repliée : icônes seules
const CMD = MAC ? "⌘" : "Ctrl ";
const DESKTOP_HELP = [
  [`${CMD}F`, "rechercher"],
  [`${CMD}N`, "ajouter un jeu ou une licence"],
  [`${CMD}1 et ${CMD}2`, "Collection et Progression"],
  [`${CMD},`, "Paramètres"],
  [`${CMD}B`, "replier la barre latérale"],
  ["Échap", "fermer ce qui est ouvert"],
];
const EASE = "cubic-bezier(0.2,0,0,1)";
// Ressorts de Material 3 Expressive : léger dépassement avant de se poser
const SPRING = "cubic-bezier(0.34,1.45,0.64,1)";
const ROUND = "'ROND' 100"; // terminaisons arrondies pour les titres
const glass = (hex, a) => `${hex}${Math.round(a * 255).toString(16).padStart(2, "0")}`;

// Tokens neutres (base noire AMOLED)
const NEUTRAL = {
  surface: "#000000",
  surfaceContainerLow: "#0B0B0D",
  surfaceContainer: "#141316",
  surfaceContainerHigh: "#1E1C20",
  surfaceContainerHighest: "#2A272C",
  onSurface: "#E6E1E5",
  onSurfaceVariant: "#C4BFCA",
  outline: "#938F99",
  outlineVariant: "#49454F",
  tertiaryContainer: "#633B48",
  onTertiaryContainer: "#FFD8E4",
  success: "#8FD99F",
  onSuccess: "#00390F",
  danger: "#FF8A80",
};

const MAC_NEUTRAL = {
  surface: "#1B1B1D",
  surfaceContainerLow: "#222225",
  surfaceContainer: "#27272A",
  surfaceContainerHigh: "#303034",
  surfaceContainerHighest: "#3C3C41",
  onSurface: "#F2F2F4",
  onSurfaceVariant: "#A9A9B1",
  outline: "#77777F",
  outlineVariant: "#46464C",
};

// Couleur d'accent de l'app (paramètres)
const ACCENTS = [
  { key: "violet", label: "Violet", primary: "#D0BCFF", onPrimary: "#381E72", primaryContainer: "#4F378B", onPrimaryContainer: "#EADDFF" },
  { key: "bleu", label: "Bleu", primary: "#A9C7FF", onPrimary: "#00315C", primaryContainer: "#1D4E8F", onPrimaryContainer: "#D6E3FF" },
  { key: "turquoise", label: "Turquoise", primary: "#7DDBD3", onPrimary: "#003733", primaryContainer: "#1E4F4A", onPrimaryContainer: "#9EEFE6" },
  { key: "vert", label: "Vert", primary: "#8FD99F", onPrimary: "#00390F", primaryContainer: "#1E5128", onPrimaryContainer: "#ADEBB3" },
  { key: "ambre", label: "Ambre", primary: "#FFD873", onPrimary: "#402D00", primaryContainer: "#5C4200", onPrimaryContainer: "#FFE08A" },
  { key: "corail", label: "Corail", primary: "#FFB4A8", onPrimary: "#5C0F00", primaryContainer: "#7D2C1B", onPrimaryContainer: "#FFDAD3" },
  { key: "rose", label: "Rose", primary: "#FFAEDA", onPrimary: "#5C0038", primaryContainer: "#7D2959", onPrimaryContainer: "#FFD8EA" },
  { key: "gris", label: "Gris", primary: "#E2E2E2", onPrimary: "#2E2E2E", primaryContainer: "#4A4A4A", onPrimaryContainer: "#F2F2F2" },
];

// Couleurs propres à chaque licence (teintes sombres pour rester AMOLED)
const LIC_COLORS = [
  { key: "rouge", label: "Rouge", card: "#1F1211", c1: "#2A1C1B", c2: "#3A1A17", c3: "#5A2A24", accent: "#FFB4A8", on: "#5C0F00", text: "#FFDAD3" },
  { key: "orange", label: "Orange", card: "#21150C", c1: "#2C1E14", c2: "#3A2414", c3: "#5C3418", accent: "#FFB68A", on: "#4A1A00", text: "#FFDBCA" },
  { key: "ambre", label: "Ambre", card: "#1F1A08", c1: "#2A230F", c2: "#3A2E0A", c3: "#5C4200", accent: "#FFD873", on: "#402D00", text: "#FFE08A" },
  { key: "vert", label: "Vert", card: "#0F1C12", c1: "#16261A", c2: "#1E3324", c3: "#1E5128", accent: "#8FD99F", on: "#00390F", text: "#ADEBB3" },
  { key: "turquoise", label: "Turquoise", card: "#0D1E1C", c1: "#142725", c2: "#1E3F3B", c3: "#1E4F4A", accent: "#7DDBD3", on: "#003733", text: "#9EEFE6" },
  { key: "bleu", label: "Bleu", card: "#0F1724", c1: "#16202F", c2: "#1D2C44", c3: "#1D4E8F", accent: "#A9C7FF", on: "#00315C", text: "#D6E3FF" },
  { key: "violet", label: "Violet", card: "#18131F", c1: "#211B2A", c2: "#2E2540", c3: "#4F378B", accent: "#D0BCFF", on: "#381E72", text: "#EADDFF" },
  { key: "rose", label: "Rose", card: "#1F1119", c1: "#2A1822", c2: "#3D2032", c3: "#7D2959", accent: "#FFAEDA", on: "#5C0038", text: "#FFD8EA" },
];

function licColor(f, T) {
  if (f.color === "neutre") {
    return {
      key: "neutre",
      card: T.surfaceContainer,
      c1: T.surfaceContainerHigh,
      c2: T.surfaceContainerHighest,
      c3: T.primaryContainer,
      accent: T.primary,
      on: T.onPrimary,
      text: T.onPrimaryContainer,
    };
  }
  const found = LIC_COLORS.find((c) => c.key === f.color);
  if (found) return found;
  let h = 0;
  for (const ch of String(f.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return LIC_COLORS[h % LIC_COLORS.length];
}

const ORDER = ["todo", "playing", "done"];
const STATUS_LABEL = { todo: "À faire", playing: "En cours", done: "Terminé" };

const CATEGORIES = [
  { key: "jeux", label: "Jeux", Icon: Gamepad2 },
  { key: "lecture", label: "Lecture", Icon: BookOpen },
  { key: "visionnage", label: "Visionnage", Icon: Clapperboard },
];
const PLATFORM_PRESETS = ["PS5", "PS4", "Switch", "PC", "Xbox", "Mobile"];
const ADD_PLACEHOLDER = { jeux: "Ajouter un jeu", lecture: "Ajouter une lecture", visionnage: "Ajouter un visionnage" };
const SORT_LABELS = { manual: "Ordre perso", alpha: "A-Z", completion: "Progression" };
const WINDOW = 8; // éléments affichés par catégorie avant « Voir les autres »
const SWIPE_OPEN = -128;

// Forme « cookie » (Material 3 Expressive), viewBox 48×48
const COOKIE =
  "M47.2,24 L46.7,25.6 L45.5,27 L43.9,28.2 L42.5,29.3 L41.7,30.4 L41.6,31.8 L41.9,33.5 L42.4,35.5 L42.4,37.4 L41.8,38.9 L40.4,39.8 L38.5,40.1 L36.5,40 L34.7,39.9 L33.4,40.3 L32.4,41.3 L31.6,42.8 L30.7,44.6 L29.5,46.1 L28,46.8 L26.4,46.7 L24.8,45.7 L23.3,44.3 L22,43.1 L20.7,42.5 L19.4,42.6 L17.7,43.3 L15.9,44.1 L14,44.5 L12.4,44.1 L11.3,42.9 L10.7,41.1 L10.4,39.1 L10.2,37.4 L9.6,36.1 L8.5,35.3 L6.8,34.8 L4.9,34.2 L3.2,33.3 L2.2,31.9 L2.1,30.3 L2.8,28.5 L3.9,26.8 L4.8,25.3 L5.2,24 L4.8,22.7 L3.9,21.2 L2.8,19.5 L2.1,17.7 L2.2,16.1 L3.2,14.7 L4.9,13.8 L6.8,13.2 L8.5,12.7 L9.6,11.9 L10.2,10.6 L10.4,8.9 L10.7,6.9 L11.3,5.1 L12.4,3.9 L14,3.5 L15.9,3.9 L17.7,4.7 L19.4,5.4 L20.7,5.5 L22,4.9 L23.3,3.7 L24.8,2.3 L26.4,1.3 L28,1.2 L29.5,1.9 L30.7,3.4 L31.6,5.2 L32.4,6.7 L33.4,7.7 L34.7,8.1 L36.5,8 L38.5,7.9 L40.4,8.2 L41.8,9.1 L42.4,10.6 L42.4,12.5 L41.9,14.5 L41.6,16.2 L41.7,17.6 L42.5,18.7 L43.9,19.8 L45.5,21 L46.7,22.4 Z";

const waveCache = new Map();
function waveBg(color) {
  if (!waveCache.has(color)) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='12'><path d='M0 6 q4 -5 8 0 t8 0' fill='none' stroke='${color}' stroke-width='3' stroke-linecap='round'/></svg>`;
    waveCache.set(color, `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  return waveCache.get(color);
}

function normalizeCategory(cat) {
  if (cat === "spinoff") return "jeux";
  if (cat === "roman" || cat === "manga") return "lecture";
  if (cat === "serie" || cat === "anime" || cat === "films") return "visionnage";
  if (CATEGORIES.some((c) => c.key === cat)) return cat;
  return "jeux";
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function normalizeLink(link) {
  if (!link) return null;
  return /^https?:\/\//i.test(link) ? link : `https://${link}`;
}

// @@PLATFORM_START
// Version APK : stockage local du téléphone, liens et vibrations natifs (Capacitor)
const store = {
  async get(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  },
};

async function openLink(rawLink) {
  const link = normalizeLink(rawLink);
  if (!link) return;
  try {
    const { Browser } = await import("@capacitor/browser");
    await Browser.open({ url: link });
  } catch (e) {
    window.open(link, "_blank", "noopener,noreferrer");
  }
}

async function haptic(kind = "light") {
  try {
    const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
    await Haptics.impact({ style: kind === "success" ? ImpactStyle.Medium : ImpactStyle.Light });
  } catch (e) {
    try {
      if (navigator.vibrate) navigator.vibrate(kind === "success" ? 40 : 10);
    } catch (e2) {}
  }
}

async function exportFile(name, text) {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Filesystem, Directory, Encoding } = await import("@capacitor/filesystem");
      const { Share } = await import("@capacitor/share");
      const res = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: "Sauvegarde Rota", url: res.uri, dialogTitle: "Enregistrer la sauvegarde" });
      return true;
    }
  } catch (e) {
    return false;
  }
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

// Geste / bouton retour Android : handler() renvoie true s'il a géré le retour
function onBackButton(handler) {
  let remove = null;
  let cancelled = false;
  (async () => {
    try {
      const { Capacitor } = await import("@capacitor/core");
      if (!Capacitor.isNativePlatform()) return;
      const { App } = await import("@capacitor/app");
      const h = await App.addListener("backButton", () => {
        if (!handler()) App.minimizeApp();
      });
      if (cancelled) h.remove();
      else remove = () => h.remove();
    } catch (e) {}
  })();
  return () => {
    cancelled = true;
    if (remove) remove();
  };
}
// @@PLATFORM_END

let hapticsEnabled = true;
function buzz(kind) {
  if (hapticsEnabled) haptic(kind);
}

function highlightMatch(text, query, color) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ background: color.bg, color: color.fg, borderRadius: 4 }}>{text.slice(idx, idx + q.length)}</span>
      {text.slice(idx + q.length)}
    </>
  );
}

function flatten(games) {
  return CATEGORIES.flatMap((cat) => games.filter((g) => normalizeCategory(g.category) === cat.key));
}

function nextStep(games) {
  const flat = flatten(games);
  const playing = flat.find((g) => g.status === "playing");
  if (playing) return playing;
  return flat.find((g) => g.status === "todo") || null;
}

function followUpOf(games, currentId) {
  const flat = flatten(games);
  const idx = flat.findIndex((g) => g.id === currentId);
  for (let i = idx + 1; i < flat.length; i++) if (flat[i].status !== "done") return flat[i];
  return null;
}

// --- Collection : les jeux possédés, indépendants des licences suivies ---
const COLLECTION_CONSOLES = ["PS5", "PS4", "3DS", "DS", "GOG"];
const FORMATS = ["Physique", "Démat"];
const NAV_H = 64;

// Les consoles d'une même famille partagent un filtre (PS4 et PS5, DS et 3DS)
function consoleGroup(c) {
  if (/^PS[45]/i.test(c)) return "PS4/PS5";
  if (/^3?DS\b/i.test(c)) return "DS/3DS";
  return c || "Autre";
}

// « ff7 », « gta 5 » ou « final fantasy 7 » trouvent tous le bon jeu
function matchesGame(forms, q) {
  if (!q.plain) return true;
  if (q.plain.split(" ").every((w) => forms.plain.includes(w))) return true;
  if (` ${forms.digits}`.includes(` ${q.digits}`)) return true;
  const short = q.plain.replace(/ /g, "");
  return short.length >= 2 && forms.initials.startsWith(short);
}

function cleanCollection(data) {
  if (!Array.isArray(data)) return [];
  return data
    .filter((g) => g && String(g.name || "").trim())
    .map((g) => ({
      id: g.id ? String(g.id) : uid(),
      name: String(g.name).trim(),
      console: g.console ? String(g.console) : "",
      format: FORMATS.includes(g.format) ? g.format : "Physique",
      note: g.note ? String(g.note) : undefined,
      cover: g.cover ? String(g.cover) : undefined,
    }));
}

// Ce qu'une ligne affiche : « missing », « owned » (sans support connu) ou les supports
function ownLabel(link) {
  return link.state === "missing" ? "missing" : link.consoles.slice(0, 2).join(" · ") || "owned";
}

function collectionKey(g) {
  return `${searchForms(g.name).digits}|${consoleGroup(g.console)}`;
}

const mergeSync = createMerger(collectionKey);
const SYNC_ERRORS = {
  offline: "Pas de connexion : ça partira au retour du réseau",
  auth: "Clé refusée ou expirée : déconnecte puis remets une clé",
  server: "GitHub ne répond pas : nouvel essai automatique",
  missing: "GitHub ne répond pas : nouvel essai automatique",
};

// Ajoute les jeux absents et renvoie le nombre d'ajouts
function mergeCollection(current, incoming) {
  const seen = new Set(current.map(collectionKey));
  const added = [];
  for (const g of incoming) {
    const k = collectionKey(g);
    if (seen.has(k)) continue;
    seen.add(k);
    added.push({ ...g, id: uid() });
  }
  return { list: [...current, ...added], added: added.length };
}

function fmtMonth(ts) {
  try {
    return new Date(ts).toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
  } catch (e) {
    return "";
  }
}

// Change le statut et note le moment où l'élément est terminé
function withStatus(g, status) {
  const next = { ...g, status };
  if (status === "done") next.doneAt = g.status === "done" && g.doneAt ? g.doneAt : Date.now();
  else delete next.doneAt;
  return next;
}

function daysSince(ts) {
  return Math.floor((Date.now() - ts) / 86400000);
}

function sinceLabel(ts) {
  if (!ts) return "jamais";
  const d = daysSince(ts);
  if (d <= 0) return "aujourd'hui";
  if (d === 1) return "hier";
  return `il y a ${d} jours`;
}

function isFullyDone(f) {
  return f.games.length > 0 && f.games.every((g) => g.status === "done");
}

function completionPct(f) {
  return f.games.length ? f.games.filter((g) => g.status === "done").length / f.games.length : 0;
}

// Éléments affichés dans une catégorie : une fenêtre autour de là où tu en es, sauf si « tout voir »
function visibleCatItems(f, catKey, hideCompleted, showAll) {
  const all = f.games.filter((g) => normalizeCategory(g.category) === catKey && (!hideCompleted || g.status !== "done"));
  if (showAll || all.length <= WINDOW + 1) return { all, items: all, start: 0, hidden: 0 };
  let anchor = all.findIndex((g) => g.status !== "done");
  if (anchor < 0) anchor = all.length;
  const start = Math.max(0, Math.min(anchor - 3, all.length - WINDOW));
  return { all, items: all.slice(start, start + WINDOW), start, hidden: all.length - WINDOW };
}

// Monte/démonte un bloc avec une animation d'entrée et de sortie
function useMountTransition(open, exitMs) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      let id2 = 0;
      const id1 = requestAnimationFrame(() => {
        id2 = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(id1);
        cancelAnimationFrame(id2);
      };
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);
  return [mounted, shown];
}

function Collapse({ open, children, ms = 280 }) {
  const [mounted, shown] = useMountTransition(open, ms);
  if (!mounted) return null;
  return (
    <div style={{ display: "grid", gridTemplateRows: shown ? "1fr" : "0fr", transition: `grid-template-rows ${ms}ms ${EASE}` }}>
      <div style={{ overflow: "hidden", minHeight: 0, opacity: shown ? 1 : 0, transition: `opacity ${ms}ms ${EASE}` }}>{children}</div>
    </div>
  );
}

function Overlay({ open, onClose, T, kind = "dialog", children }) {
  const desktop = useContext(Desktop);
  const [mounted, shown] = useMountTransition(open, 240);
  const last = useRef(children);
  if (open) last.current = children;
  if (!mounted) return null;
  const sheet = kind === "sheet" && !desktop;
  return createPortal(
    <div
      className="rota-root"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        display: "flex",
        alignItems: sheet ? "flex-end" : "center",
        justifyContent: "center",
        padding: sheet ? 0 : 24,
        fontFamily: FONT,
        color: T.onSurface,
      }}
    >
      <div
        onClick={onClose}
        style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: desktop ? "none" : "blur(12px)", WebkitBackdropFilter: desktop ? "none" : "blur(12px)", opacity: shown ? 1 : 0, transition: `opacity 240ms ${EASE}` }}
      />
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: sheet || (kind === "sheet" && desktop) ? 480 : 340,
          background: sheet ? T.surfaceContainer : T.surfaceContainerHigh,
          borderRadius: sheet ? "28px 28px 0 0" : desktop ? 16 : 28,
          boxShadow: desktop ? "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.09)" : "none",
          maxHeight: sheet ? "88vh" : "calc(100vh - 48px)",
          overflowY: "auto",
          paddingTop: kind === "sheet" && desktop ? 12 : 0,
          paddingBottom: sheet ? "calc(16px + env(safe-area-inset-bottom))" : kind === "sheet" ? 20 : 0,
          transform: shown ? "none" : sheet ? "translate3d(0,100%,0)" : "scale(0.92)",
          opacity: sheet || shown ? 1 : 0,
          transition: `transform ${sheet ? 360 : 300}ms ${sheet || !shown ? EASE : SPRING}, opacity 200ms ${EASE}`,
        }}
      >
        {sheet && <div style={{ width: 32, height: 4, borderRadius: 2, background: T.outlineVariant, margin: "16px auto 4px" }} />}
        {last.current}
      </div>
    </div>,
    document.body
  );
}

// Compteur en forme de cookie : pourcentage, ou coche verte à 100 %
const Cookie = memo(function Cookie({ value, lc, T, size = 48 }) {
  const full = value >= 1;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        style={{ display: "block", transform: `rotate(${Math.round(value * 320)}deg)`, transition: `transform 700ms ${EASE}` }}
        aria-hidden="true"
      >
        <path d={COOKIE} fill={full ? T.success : lc.c2} style={{ transition: "fill 300ms ease" }} />
      </svg>
      <span
        className="flex items-center justify-center"
        style={{
          position: "absolute",
          inset: 0,
          fontSize: size >= 48 ? 14 : 12,
          fontWeight: 750,
          color: full ? T.onSuccess : lc.accent,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {full ? <Check size={size >= 48 ? 22 : 18} strokeWidth={3} /> : Math.round(value * 100)}
      </span>
    </div>
  );
});

// Barre de progression ondulée (Material 3 Expressive)
function WaveProgress({ value, lc, moving }) {
  const partial = value > 0 && value < 1;
  return (
    <div className="flex items-center" style={{ gap: partial ? 6 : 0, height: 12 }}>
      <div
        className={moving ? "wave-move" : undefined}
        style={{
          width: `${value * 100}%`,
          flexShrink: 0,
          height: 12,
          backgroundImage: waveBg(lc.accent),
          backgroundRepeat: "repeat-x",
          backgroundSize: "16px 12px",
          backgroundPosition: "left center",
          transition: `width 500ms ${EASE}`,
        }}
      />
      <div style={{ flex: "1 1 0", minWidth: 0, height: 4, borderRadius: 2, background: lc.c2 }} />
    </div>
  );
}

function Field({ icon, value, onChange, placeholder, T, autoFocus, onEnter }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => {
      try {
        ref.current && ref.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 320);
    return () => clearTimeout(t);
  }, [autoFocus]);
  return (
    <div className="flex items-center gap-3 rounded-2xl px-4 min-w-0" style={{ height: 52, background: T.surfaceContainerHighest }}>
      {icon}
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter && onEnter()}
        placeholder={placeholder}
        className="flex-1 min-w-0 bg-transparent outline-none"
        style={{ color: T.onSurface, fontSize: 16 }}
      />
    </div>
  );
}

function PlatformChips({ value, onPick, T, selBg, selText, presets }) {
  return (
    <div className="flex flex-wrap gap-2">
      {(presets || PLATFORM_PRESETS).map((p) => {
        const on = value === p;
        return (
          <button
            key={p}
            onClick={() => onPick(on ? "" : p)}
            aria-pressed={on}
            className="m3-btn morph flex items-center gap-1 px-3.5"
            style={{
              height: 38,
              fontSize: 14,
              fontWeight: 600,
              borderRadius: on ? 19 : 10,
              background: on ? selBg || T.primary : T.surfaceContainerHighest,
              color: on ? selText || T.onPrimary : T.onSurface,
            }}
          >
            {on && <Check size={18} />}
            {p}
          </button>
        );
      })}
    </div>
  );
}

function StatusNode({ status, lc, T }) {
  if (status === "done") {
    return (
      <span className="flex items-center justify-center" style={{ width: 18, height: 18, borderRadius: 9, background: lc.accent, color: lc.on }}>
        <Check size={11} strokeWidth={3.5} />
      </span>
    );
  }
  if (status === "playing") {
    return (
      <span
        className="flex items-center justify-center node-pulse"
        style={{ width: 22, height: 22, borderRadius: 11, background: lc.card, border: `2px solid ${lc.accent}`, boxSizing: "border-box", "--halo": `${lc.accent}33` }}
      >
        <span style={{ width: 10, height: 10, borderRadius: 5, background: lc.accent }} />
      </span>
    );
  }
  return <span style={{ width: 16, height: 16, borderRadius: 8, background: lc.card, border: `2px solid ${T.outlineVariant}`, boxSizing: "border-box" }} />;
}

// --- Une étape de la chronologie (jeu, livre ou film) ---
const GameRow = memo(function GameRow({ g, fid, catKey, lc, T, query, dragging, justAdded, topLine, bottomLine, compact, swipeOpen, own, act, refs }) {
  const desktop = useContext(Desktop);
  const nodeRef = useRef(null);
  const prevStatus = useRef(g.status);
  useEffect(() => {
    if (prevStatus.current === g.status) return;
    prevStatus.current = g.status;
    const el = nodeRef.current;
    if (el && el.animate) {
      el.animate([{ transform: "scale(0.55)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 340, easing: "cubic-bezier(0.2,0,0,1)" });
    }
  }, [g.status]);
  const playing = g.status === "playing";
  const done = g.status === "done";
  const nextStatus = ORDER[(ORDER.indexOf(g.status) + 1) % ORDER.length];
  const NextIcon = nextStatus === "done" ? Check : nextStatus === "playing" ? Play : RotateCcw;
  const fgMin = compact ? 34 : playing ? 48 : 40;
  const hl = { bg: lc.c3, fg: lc.text };
  return (
    <div
      ref={(el) => (refs.item.current[g.id] = el)}
      className="flex items-stretch min-w-0"
      style={{ gap: 8, opacity: dragging ? 0.25 : 1, transition: "opacity 150ms ease", animation: justAdded ? `itemIn 300ms ${EASE}` : undefined }}
    >
      <div className="shrink-0 flex flex-col items-center" style={{ width: 28 }}>
        <div style={{ width: 2, flex: "1 1 0", background: topLine }} />
        <button
          data-no-drag
          onClick={() => act.cycle(fid, g.id)}
          aria-label={`Statut : ${STATUS_LABEL[g.status]}`}
          className="shrink-0 flex items-center justify-center"
          style={{ width: 28, height: 28, margin: "-4px 0", background: "transparent", position: "relative", zIndex: 1 }}
        >
          <span ref={nodeRef} className="flex">
            <StatusNode status={g.status} lc={lc} T={T} />
          </span>
        </button>
        <div style={{ width: 2, flex: "1 1 0", background: bottomLine }} />
      </div>

      <div className="relative flex-1 min-w-0" data-dir={swipeOpen ? "left" : undefined} style={{ margin: playing && !compact ? "6px 0" : "2px 0", overflow: "hidden", borderRadius: 16 }}>
        <div
          className="swipe-layer swipe-status flex items-center gap-2"
          style={{ position: "absolute", inset: 0, borderRadius: 16, background: lc.c3, color: lc.text, paddingLeft: 14, fontSize: 13, fontWeight: 600 }}
        >
          <NextIcon size={16} strokeWidth={2.4} />
          {STATUS_LABEL[nextStatus]}
        </div>
        <div
          data-swipe-actions={g.id}
          className="swipe-layer swipe-actions flex items-center justify-end gap-2"
          style={{ position: "absolute", inset: 0, paddingRight: 4 }}
        >
          <button
            onClick={() => act.editGame(fid, g)}
            aria-label="Modifier"
            tabIndex={swipeOpen ? 0 : -1}
            className="m3-btn flex items-center justify-center rounded-full"
            style={{ width: 36, height: 36, background: lc.c3, color: lc.text }}
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={() => act.duplicateGame(fid, g.id)}
            aria-label="Dupliquer"
            tabIndex={swipeOpen ? 0 : -1}
            className="m3-btn flex items-center justify-center rounded-full"
            style={{ width: 36, height: 36, background: T.surfaceContainerHighest, color: T.onSurface }}
          >
            <Copy size={18} />
          </button>
          <button
            onClick={() => act.askDeleteGame(fid, g)}
            aria-label="Supprimer"
            tabIndex={swipeOpen ? 0 : -1}
            className="m3-btn flex items-center justify-center rounded-full"
            style={{ width: 36, height: 36, background: "#5C1A1A", color: T.danger }}
          >
            <Trash2 size={18} />
          </button>
        </div>

        <div
          onPointerDown={(e) => act.gameDown(e, fid, catKey, g)}
          onContextMenu={(e) => e.preventDefault()}
          className="row-main flex items-center min-w-0"
          style={{
            position: "relative",
            minHeight: fgMin,
            gap: 8,
            borderRadius: 16,
            background: playing ? lc.c2 : lc.card,
            padding: playing ? "4px 4px 4px 14px" : "0 4px 0 4px",
            touchAction: "pan-y",
            transform: swipeOpen ? `translateX(${SWIPE_OPEN}px)` : "translateX(0px)",
            transition: `transform 260ms ${EASE}`,
            cursor: "grab",
          }}
        >
          <div className="flex flex-col min-w-0 flex-1" style={{ padding: "6px 0" }}>
            <span
              style={{
                fontSize: compact ? 14 : 15,
                lineHeight: "20px",
                color: done ? T.onSurfaceVariant : playing ? lc.text : T.onSurface,
                fontWeight: playing ? 600 : 400,
                overflowWrap: "anywhere",
              }}
            >
              {highlightMatch(g.name, query, hl)}
            </span>
            {playing && !compact && <span style={{ fontSize: 12, lineHeight: "16px", color: lc.accent }}>En cours</span>}
            {own === "missing" && !done && (
              <span className="flex items-center" style={{ gap: 4, fontSize: 12, lineHeight: "16px", color: lc.accent }}>
                <ShoppingBag size={14} />À acheter
              </span>
            )}
            {!compact && (g.note || (done && g.doneAt)) && (
              <span style={{ fontSize: 12, lineHeight: "16px", color: T.onSurfaceVariant, overflowWrap: "anywhere" }}>
                {[done && g.doneAt ? `Terminé en ${fmtMonth(g.doneAt)}` : null, g.note || null].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
          {desktop && (
            <span data-no-drag className="on-hover shrink-0 flex">
              {[
                ["Modifier", Pencil, () => act.editGame(fid, g)],
                ["Dupliquer", Copy, () => act.duplicateGame(fid, g.id)],
                ["Supprimer", Trash2, () => act.askDeleteGame(fid, g), T.danger],
              ].map(([label, Icon, go, color]) => (
                <button key={label} onClick={go} aria-label={`${label} ${g.name}`} title={label} className="m3-btn flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 8, color: color || T.onSurfaceVariant }}>
                  <Icon size={18} />
                </button>
              ))}
            </span>
          )}
          {(own && own !== "missing" && own !== "owned") || g.platform ? (
            <span
              className="shrink-0 flex items-center rounded-full px-2"
              style={{ gap: 3, fontSize: 11, lineHeight: "22px", fontWeight: 600, background: playing ? lc.c3 : T.surfaceContainerHighest, color: playing ? lc.text : T.onSurfaceVariant }}
              title={own && own !== "missing" ? "Dans ta collection" : undefined}
            >
              {own && own !== "missing" && <Check size={13} color={T.success} role="img" aria-label="Dans ta collection" />}
              {own && own !== "missing" && own !== "owned" ? own : g.platform}
            </span>
          ) : own === "owned" ? (
            <Check size={16} color={T.success} className="shrink-0" role="img" aria-label="Je l'ai" />
          ) : null}
          {g.link && (
            <button
              data-no-drag
              onClick={() => openLink(g.link)}
              className="m3-btn shrink-0 flex items-center justify-center rounded-full"
              style={{ width: 32, height: 32, color: T.onSurfaceVariant }}
              aria-label="Ouvrir le lien"
            >
              <ExternalLink size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

const BURST = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const d = 34 + (i % 3) * 12;
  return { dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d), s: i % 3 === 0 ? 12 : 7, delay: (i % 4) * 30 };
});

// --- Une carte de licence ---
const FranchiseCard = memo(function FranchiseCard(p) {
  const {
    f,
    draggable,
    T,
    query,
    hideCompleted,
    showRemaining,
    isExpanded,
    newGameInput,
    newGameCat,
    newGameLink,
    newGamePlatform,
    showLink,
    showPlatform,
    collapsedKey,
    showAllKey,
    draggingId,
    justAddedGameId,
    justAdded,
    isDraggingFranchise,
    swipeOpenId,
    celebrate,
    compact,
    platforms,
    ownKey,
    mode,
    selected,
    act,
    refs,
  } = p;
  const own = useMemo(() => new Map(ownKey ? JSON.parse(ownKey) : []), [ownKey]);

  const lc = useMemo(() => licColor(f, T), [f.color, f.id, T]);
  const total = f.games.length;
  const done = f.games.filter((g) => g.status === "done").length;
  const ratio = total ? done / total : 0;
  const full = total > 0 && done === total;
  const q = query.trim().toLowerCase();
  const matchesInside = !!q && !f.name.toLowerCase().includes(q) && f.games.some((g) => g.name.toLowerCase().includes(q));
  const isOpen = mode === "detail" || (mode !== "row" && (isExpanded || matchesInside));
  const activeCategory = newGameCat;
  const upNext = nextStep(f.games);
  const typed = newGameInput.trim().toLowerCase();
  const isDup = !!typed && f.games.some((g) => g.name.trim().toLowerCase() === typed);
  const catIdx = CATEGORIES.findIndex((c) => c.key === activeCategory);
  const catLabel = CATEGORIES[catIdx].label;
  const CatIcon = CATEGORIES[catIdx].Icon;
  const nextCat = CATEGORIES[(catIdx + 1) % CATEGORIES.length];
  const hl = { bg: lc.c3, fg: lc.text };

  return (
    <div
      ref={(el) => (refs.franchise.current[f.id] = el)}
      className="overflow-hidden"
      style={{
        position: "relative",
        borderRadius: mode === "row" ? 16 : mode ? 20 : 28,
        background: lc.card,
        boxShadow: selected ? `inset 0 0 0 2px ${lc.accent}` : undefined,
        opacity: isDraggingFranchise ? 0.3 : 1,
        transition: "opacity 150ms ease, background-color 300ms ease",
        animation: justAdded ? `itemIn 300ms ${EASE}` : undefined,
      }}
    >
      {full && (
        <>
          <Sparkles size={14} color={lc.accent} style={{ position: "absolute", left: compact ? 44 : 52, top: compact ? 4 : 8, pointerEvents: "none" }} aria-hidden="true" />
          <Sparkles size={10} color={T.success} style={{ position: "absolute", left: 10, top: compact ? 40 : 52, pointerEvents: "none" }} aria-hidden="true" />
        </>
      )}
      {celebrate && (
        <div aria-hidden="true" style={{ position: "absolute", left: compact ? 34 : 40, top: compact ? 30 : 40, width: 0, height: 0, pointerEvents: "none", zIndex: 2 }}>
          {BURST.map((b, i) => (
            <span
              key={i}
              className="burst"
              style={{
                position: "absolute",
                left: -b.s / 2,
                top: -b.s / 2,
                width: b.s,
                height: b.s,
                borderRadius: b.s,
                background: i % 3 === 0 ? T.success : i % 3 === 1 ? lc.accent : T.primary,
                "--dx": `${b.dx}px`,
                "--dy": `${b.dy}px`,
                animationDelay: `${b.delay}ms`,
              }}
            />
          ))}
        </div>
      )}

      <div
        role="button"
        onClick={() => (mode === "row" ? act.select(f.id) : mode === "detail" ? null : act.toggleExpand(f.id))}
        onPointerDown={draggable ? (e) => act.franchiseDown(e, f) : undefined}
        onContextMenu={(e) => e.preventDefault()}
        className="m3-btn flex items-center min-w-0"
        style={{ gap: 14, padding: compact ? "10px 6px 10px 14px" : "16px 6px 14px 16px", touchAction: "manipulation", cursor: mode === "detail" ? "default" : "pointer" }}
      >
        <Cookie value={ratio} lc={lc} T={T} size={compact ? 40 : 48} />
        <div className="flex flex-col min-w-0 flex-1">
          <span style={{ fontSize: compact ? 16 : 18, fontWeight: 650, lineHeight: compact ? "22px" : "24px", color: T.onSurface, overflowWrap: "anywhere" }}>
            {highlightMatch(f.name, query, hl)}
          </span>
          {upNext ? (
            <span style={{ fontSize: 13, lineHeight: "18px", color: upNext.status === "playing" ? lc.accent : T.onSurfaceVariant }}>
              {upNext.status === "playing" ? "En cours : " : "Prochaine étape : "}
              {upNext.name}
            </span>
          ) : total > 0 ? (
            <span style={{ fontSize: 13, lineHeight: "18px", color: T.success, fontWeight: 600 }}>Licence terminée à 100 %</span>
          ) : (
            <span style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>Rien d'ajouté pour l'instant</span>
          )}
        </div>
        <span className="shrink-0 px-2" style={{ fontSize: 13, fontWeight: 500, color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>
          {done}/{total}
        </span>
        <span
          className="shrink-0 flex items-center justify-center"
          style={{ display: mode ? "none" : undefined, width: 32, height: 32, color: T.onSurfaceVariant, transform: isOpen ? "rotate(180deg)" : "none", transition: `transform 280ms ${EASE}` }}
        >
          <ChevronDown size={20} />
        </span>
      </div>

      <Collapse open={isOpen}>
        <div className="flex flex-col px-3 pb-3" style={{ gap: 10 }}>
          <div style={{ padding: "0 8px 2px" }}>
            <WaveProgress value={ratio} lc={lc} moving={f.games.some((g) => g.status === "playing")} />
          </div>


          {CATEGORIES.map((cat, ci) => {
            const { all, items, start, hidden } = visibleCatItems(f, cat.key, hideCompleted, showAllKey[ci] === "1");
            if (all.length === 0) return null;
            const collapsed = collapsedKey[ci] === "1";
            const showingAll = showAllKey[ci] === "1";
            const Icon = cat.Icon;
            return (
              <div key={cat.key} className="flex flex-col">
                <button onClick={() => act.toggleCategory(f.id, cat.key)} className="m3-btn flex items-center gap-2 w-full rounded-xl px-1" style={{ height: 40 }}>
                  <Icon size={18} color={lc.accent} />
                  <span style={{ fontSize: 15, fontWeight: 600, color: T.onSurface }}>{cat.label}</span>
                  <span className="rounded-full px-2" style={{ fontSize: 11, lineHeight: "18px", fontWeight: 600, background: lc.c2, color: T.onSurfaceVariant }}>
                    {all.length}
                  </span>
                  <span className="flex-1" />
                  <span className="flex items-center" style={{ color: T.onSurfaceVariant, transform: collapsed ? "rotate(-90deg)" : "none", transition: `transform 240ms ${EASE}` }}>
                    <ChevronDown size={18} />
                  </span>
                </button>
                <Collapse open={!collapsed} ms={240}>
                  <div className="flex flex-col pt-1">
                    {items.map((g, i) => {
                      const absIdx = start + i;
                      const prevExists = absIdx > 0;
                      const next = all[absIdx + 1];
                      const topLine = !prevExists ? "transparent" : g.status !== "todo" ? lc.accent : T.outlineVariant;
                      const bottomLine = !next ? "transparent" : next.status !== "todo" ? lc.accent : T.outlineVariant;
                      return (
                        <GameRow
                          key={g.id}
                          g={g}
                          fid={f.id}
                          catKey={cat.key}
                          lc={lc}
                          T={T}
                          query={query}
                          dragging={draggingId === g.id}
                          justAdded={justAddedGameId === g.id}
                          topLine={topLine}
                          bottomLine={bottomLine}
                          compact={compact}
                          swipeOpen={swipeOpenId === g.id}
                          own={own.get(g.id)}
                          act={act}
                          refs={refs}
                        />
                      );
                    })}
                    {(hidden > 0 || showingAll) && all.length > WINDOW + 1 && (
                      <button
                        onClick={() => act.toggleShowAll(f.id, cat.key)}
                        className="m3-btn self-start rounded-full px-3"
                        style={{ height: 36, marginLeft: 28, fontSize: 13, fontWeight: 600, color: lc.accent }}
                      >
                        {showingAll ? "Réduire" : `Voir les ${hidden} autres`}
                      </button>
                    )}
                  </div>
                </Collapse>
              </div>
            );
          })}

          {total === 0 && (
            <span className="px-1" style={{ fontSize: 13, color: T.onSurfaceVariant }}>
              Ajoute un jeu, une lecture ou un visionnage juste en dessous.
            </span>
          )}

          {/* Ajout d'un élément : icône de catégorie (toucher pour changer), champ, options */}
          <div className="flex flex-col gap-2" style={{ marginTop: 6 }}>
            <div className="flex items-center gap-1 rounded-full min-w-0" style={{ height: 52, padding: "0 6px", background: lc.c1 }}>
              <button
                onClick={() => act.setNewGameCat(f.id, nextCat.key)}
                aria-label={`Catégorie : ${catLabel} (toucher pour changer)`}
                className="m3-btn press shrink-0 rounded-full flex items-center justify-center"
                style={{ width: 40, height: 40, background: lc.c3, color: lc.text }}
              >
                <span key={activeCategory} className="flex" style={{ animation: `popIn 220ms ${EASE}` }}>
                  <CatIcon size={18} />
                </span>
              </button>
              <input
                value={newGameInput}
                onChange={(e) => act.setNewGameInput(f.id, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && act.addGame(f.id)}
                placeholder={ADD_PLACEHOLDER[activeCategory]}
                className="flex-1 min-w-0 bg-transparent outline-none"
                style={{ color: T.onSurface, fontSize: 15, paddingLeft: 8 }}
              />
              <button
                onClick={() => act.toggleLinkField(f.id)}
                className="m3-btn shrink-0 rounded-full flex items-center justify-center"
                style={{ width: 36, height: 36, background: showLink ? lc.c3 : "transparent", color: showLink ? lc.text : T.onSurfaceVariant }}
                aria-label="Ajouter un lien"
              >
                <Link2 size={17} />
              </button>
              {activeCategory === "jeux" && (
                <button
                  onClick={() => act.togglePlatformField(f.id)}
                  className="m3-btn shrink-0 rounded-full flex items-center justify-center"
                  style={{ width: 36, height: 36, background: showPlatform ? lc.c3 : "transparent", color: showPlatform ? lc.text : T.onSurfaceVariant }}
                  aria-label="Ajouter une plateforme"
                >
                  <Gamepad2 size={17} />
                </button>
              )}
              <button
                onClick={() => act.addGame(f.id)}
                className="m3-btn press shrink-0 rounded-full flex items-center justify-center"
                style={{ width: 40, height: 40, background: lc.accent, color: lc.on }}
                aria-label="Ajouter l'élément"
              >
                <Plus size={20} />
              </button>
            </div>
            {isDup && (
              <span className="px-4" style={{ fontSize: 12, color: "#FFCC80" }}>
                Déjà présent dans cette licence
              </span>
            )}

            <Collapse open={showLink} ms={220}>
              <div className="flex items-center gap-3 rounded-full px-4" style={{ height: 44, background: lc.c1 }}>
                <Link2 size={15} color={T.onSurfaceVariant} className="shrink-0" />
                <input
                  value={newGameLink}
                  onChange={(e) => act.setNewGameLink(f.id, e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && act.addGame(f.id)}
                  placeholder="Lien (vidéo, résumé...)"
                  className="flex-1 min-w-0 bg-transparent outline-none"
                  style={{ color: T.onSurface, fontSize: 14 }}
                />
              </div>
            </Collapse>

            <Collapse open={showPlatform && activeCategory === "jeux"} ms={220}>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 rounded-full px-4" style={{ height: 44, background: lc.c1 }}>
                  <Gamepad2 size={15} color={T.onSurfaceVariant} className="shrink-0" />
                  <input
                    value={newGamePlatform}
                    onChange={(e) => act.setNewGamePlatform(f.id, e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && act.addGame(f.id)}
                    placeholder="Plateforme (PS5, Switch, PC...)"
                    className="flex-1 min-w-0 bg-transparent outline-none"
                    style={{ color: T.onSurface, fontSize: 14 }}
                  />
                </div>
                <PlatformChips value={newGamePlatform} onPick={(v) => act.setNewGamePlatform(f.id, v)} T={T} selBg={lc.c3} selText={lc.text} presets={platforms} />
              </div>
            </Collapse>
          </div>

          {/* Actions de la licence */}
          <div className="flex items-center" style={{ gap: 2 }}>
            {[
              { icon: <Pencil size={16} />, label: "Modifier", onClick: () => act.rename(f) },
              { icon: f.paused ? <Play size={16} /> : <Pause size={16} />, label: f.paused ? "Reprendre" : "Pause", onClick: () => act.togglePause(f.id) },
              { icon: <Trash2 size={16} />, label: "Supprimer", onClick: () => act.askDeleteFranchise(f), danger: true },
            ].map((a, i) => (
              <button
                key={a.label}
                onClick={a.onClick}
                className="m3-btn morph flex-1 min-w-0 flex items-center justify-center gap-1.5"
                style={{ height: 44, borderRadius: i === 0 ? "22px 8px 8px 22px" : i === 2 ? "8px 22px 22px 8px" : 8, background: lc.c1, color: a.danger ? T.danger : T.onSurfaceVariant, fontSize: 13, fontWeight: 600 }}
              >
                {a.icon}
                <span className="truncate">{a.label}</span>
              </button>
            ))}
          </div>
        </div>
      </Collapse>
    </div>
  );
});

function Switch({ on, T }) {
  return (
    <span
      aria-hidden="true"
      style={{
        position: "relative",
        flexShrink: 0,
        width: 52,
        height: 32,
        borderRadius: 16,
        boxSizing: "border-box",
        background: on ? T.primary : T.surfaceContainerHighest,
        border: `2px solid ${on ? T.primary : T.outline}`,
        transition: `background-color 200ms ${EASE}, border-color 200ms ${EASE}`,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: "50%",
          left: on ? 22 : 4,
          width: on ? 24 : 16,
          height: on ? 24 : 16,
          marginTop: on ? -12 : -8,
          borderRadius: 12,
          background: on ? T.onPrimary : T.outline,
          color: T.primary,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: `all 320ms ${SPRING}`,
        }}
      >
        {on && <Check size={16} />}
      </span>
    </span>
  );
}

// --- Briques de la page Paramètres (style Android 16) ---
function SettingsGroup({ children, T }) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <div className="flex flex-col" style={{ gap: 2 }}>
      {items.map((child, i) => {
        const first = i === 0;
        const last = i === items.length - 1;
        const r = (a) => (a ? 24 : 6);
        return (
          <div
            key={i}
            className="overflow-hidden"
            style={{
              background: T.surfaceContainer,
              borderTopLeftRadius: r(first),
              borderTopRightRadius: r(first),
              borderBottomLeftRadius: r(last),
              borderBottomRightRadius: r(last),
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

function SettingRow({ icon, tint, title, sub, right, onClick, danger, T }) {
  return (
    <button
      onClick={onClick}
      className="m3-btn w-full flex items-center text-left"
      style={{ minHeight: 72, gap: 16, padding: "8px 16px", color: danger ? T.danger : T.onSurface }}
    >
      <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, background: tint.bg, color: tint.fg }}>
        {icon}
      </span>
      <span className="flex flex-col flex-1 min-w-0">
        <span style={{ fontSize: 16, lineHeight: "22px" }}>{title}</span>
        {sub && <span style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>{sub}</span>}
      </span>
      {right}
    </button>
  );
}

function SectionLabel({ children, T }) {
  return <div style={{ fontSize: 14, fontWeight: 600, color: T.primary, margin: "24px 16px 8px" }}>{children}</div>;
}

// --- Onglet Collection ---
// Jaquette au format 3:4. Les boîtes d'un autre format restent entières, sur leur propre image floutée.
const Cover = memo(function Cover({ cover, src, T, radius = 12, icon = 28 }) {
  const known = useCover(cover);
  const url = src || known;
  const [fit, setFit] = useState("cover");
  return (
    <div className="cover relative overflow-hidden w-full" style={{ aspectRatio: "3 / 4", borderRadius: radius, background: T.surfaceContainerHigh }}>
      {url ? (
        <>
          {fit === "contain" && <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(14px) brightness(0.5)", transform: "scale(1.2)" }} />}
          <img
            src={url}
            alt=""
            draggable={false}
            onLoad={(e) => {
              const ratio = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight;
              setFit(ratio > 0.9 || ratio < 0.62 ? "contain" : "cover");
            }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit }}
          />
        </>
      ) : (
        <span className="flex items-center justify-center" style={{ position: "absolute", inset: 0, color: T.outlineVariant }}>
          <Gamepad2 size={icon} />
        </span>
      )}
    </div>
  );
});

const CollectionTile = memo(function CollectionTile({ g, done, T, query, onEdit }) {
  return (
    <button onClick={() => onEdit(g)} className="tile min-w-0 flex flex-col text-left" style={{ gap: 6, color: T.onSurface, contentVisibility: "auto", containIntrinsicSize: "auto 210px" }}>
      <span className="relative block w-full">
        <Cover cover={g.cover} T={T} radius={18} />
        {done && (
          <span className="flex items-center justify-center rounded-full" role="img" aria-label="Terminé" style={{ position: "absolute", right: 8, top: 8, width: 26, height: 26, background: T.success, color: T.onSuccess, boxShadow: "0 2px 6px rgba(0,0,0,0.5)" }}>
            <Check size={18} />
          </span>
        )}
        {g.console && (
          <span className="rounded-full px-2" style={{ position: "absolute", left: 8, bottom: 8, fontSize: 11, lineHeight: "20px", fontWeight: 600, background: "rgba(0,0,0,0.72)", color: "#fff" }}>
            {g.console}
          </span>
        )}
      </span>
      <span style={{ fontSize: 13, lineHeight: "17px", minHeight: 34, fontWeight: 500, padding: "0 2px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>
        {highlightMatch(g.name, query, { bg: T.primaryContainer, fg: T.onPrimaryContainer })}
      </span>
    </button>
  );
});

// Choix de la jaquette dans la feuille de modification
function CoverPicker({ name, cover, onPick, T }) {
  const [results, setResults] = useState(null);
  const [message, setMessage] = useState("");
  const fileRef = useRef(null);
  async function search() {
    setMessage("Recherche…");
    setResults(null);
    try {
      const list = await searchCovers(name);
      setResults(list);
      setMessage(list.length ? "" : "Rien trouvé. Essaie avec le nom anglais du jeu.");
    } catch (e) {
      setMessage("Pas de connexion pour chercher une jaquette.");
    }
  }
  async function fromFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      onPick(await coverFromFile(file));
      setMessage("");
    } catch (err) {
      setMessage("Cette image ne peut pas être lue.");
    }
  }
  const actions = [
    [<Search size={16} />, "Chercher une jaquette", search],
    [<ImagePlus size={16} />, "Depuis mes images", () => fileRef.current.click()],
    cover && cover !== "none" ? [<ImageOff size={16} />, "Enlever", () => onPick("none")] : null,
  ].filter(Boolean);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div className="shrink-0" style={{ width: 88 }}>
          <Cover cover={cover} T={T} />
        </div>
        <div className="flex flex-col items-start min-w-0" style={{ gap: 2 }}>
          {actions.map(([icon, label, go]) => (
            <button key={label} onClick={go} className="m3-btn flex items-center gap-2 rounded-full px-3" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
              {icon}
              {label}
            </button>
          ))}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={fromFile} />
      </div>
      {message && <span style={{ fontSize: 13, color: T.onSurfaceVariant }}>{message}</span>}
      {results && results.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto" style={{ margin: "0 -24px", padding: "0 24px" }}>
          {results.map((x) => (
            <button key={x.ref} onClick={() => onPick(x.ref)} aria-label={`Choisir ${x.title}`} className="press shrink-0 rounded-xl" style={{ width: 76, padding: 3, border: `2px solid ${cover === x.ref ? T.primary : "transparent"}` }}>
              <Cover src={x.src} T={T} radius={8} icon={20} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const CollectionRow = memo(function CollectionRow({ g, done, letter, first, last, T, query, onEdit }) {
  const Icon = g.format === "Démat" ? CloudDownload : Disc3;
  return (
    <div className="flex items-stretch min-w-0" style={{ gap: 4, marginTop: first ? 10 : 0 }}>
      <span className="shrink-0 flex items-center justify-center" style={{ width: 24, fontSize: 18, fontWeight: 700, fontVariationSettings: ROUND, color: T.primary }}>
        {letter}
      </span>
      <button
        onClick={() => onEdit(g)}
        className="m3-btn flex-1 min-w-0 flex items-center text-left"
        style={{ minHeight: 72, gap: 14, padding: "8px 14px 8px 10px", background: T.surfaceContainer, color: T.onSurface, borderRadius: `${first ? "24px 24px" : "6px 6px"} ${last ? "24px 24px" : "6px 6px"}` }}
      >
        <span className="shrink-0" style={{ width: 42 }}>
          <Cover cover={g.cover} T={T} radius={10} icon={18} />
        </span>
        <span className="flex flex-col flex-1 min-w-0">
          <span style={{ fontSize: 16, lineHeight: "22px", overflowWrap: "anywhere" }}>
            {highlightMatch(g.name, query, { bg: T.primaryContainer, fg: T.onPrimaryContainer })}
          </span>
          {g.note && <span style={{ fontSize: 12, lineHeight: "16px", color: T.onSurfaceVariant, overflowWrap: "anywhere" }}>{g.note}</span>}
        </span>
        {done && <Check size={20} color={T.success} className="shrink-0" role="img" aria-label="Terminé" />}
        <Icon size={18} color={T.onSurfaceVariant} className="shrink-0" role="img" aria-label={g.format} />
        {g.console && (
          <span className="shrink-0 rounded-md px-1.5" style={{ fontSize: 11, lineHeight: "20px", fontWeight: 500, background: T.surfaceContainerHighest, color: T.onSurfaceVariant }}>
            {g.console}
          </span>
        )}
      </button>
    </div>
  );
});

const groupRank = (n) => ["PS4/PS5", "DS/3DS", "GOG"].indexOf(n) + 1 || 99;
const letterOf = (forms) => (/^[a-z]/.test(forms.plain) ? forms.plain[0].toUpperCase() : "#");

function CollectionView({ items, loaded, T, scrolled, query, setQuery, filter, setFilter, onEdit, onImport, onSettings, grid, onToggleGrid, finished, onAdd }) {
  const desktop = useContext(Desktop);
  const dq = useDeferredValue(query);
  const sorted = useMemo(
    () =>
      [...items]
        .sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base", numeric: true }))
        .map((g) => ({ g, forms: searchForms(g.name), group: consoleGroup(g.console) })),
    [items]
  );
  const found = useMemo(() => {
    const q = searchForms(dq);
    return sorted.filter((x) => matchesGame(x.forms, q));
  }, [sorted, dq]);
  const groups = useMemo(() => {
    const count = new Map();
    sorted.forEach((x) => count.set(x.group, 0));
    found.forEach((x) => count.set(x.group, count.get(x.group) + 1));
    return [...count].sort((a, b) => groupRank(a[0]) - groupRank(b[0]) || a[0].localeCompare(b[0]));
  }, [sorted, found]);
  const active = groups.some(([n]) => n === filter) ? filter : null;
  const shown = active ? found.filter((x) => x.group === active) : found;
  let prev = "";
  return (
    <div>
      <ScreenHeader
        T={T}
        title="Collection"
        sub={items.length > 0 ? (desktop && (active || dq.trim()) ? `${active ? `${active} · ` : ""}${shown.length} ${shown.length > 1 ? "jeux" : "jeu"}` : `${items.length} ${items.length > 1 ? "jeux" : "jeu"}`) : null}
        scrolled={scrolled}
        query={query}
        setQuery={setQuery}
        placeholder="Est-ce que je l'ai ?"
        searchLabel="Rechercher dans la collection"
        wide
        onAdd={onAdd}
        addLabel="Ajouter"
        actions={
          <>
            {items.length > 0 && (
              <IconBtn onClick={onToggleGrid} label={grid ? "Afficher en liste" : "Afficher en grille"} T={T}>
                {grid ? <List size={24} /> : <LayoutGrid size={24} />}
              </IconBtn>
            )}
            {!desktop && (
              <IconBtn onClick={onSettings} label="Paramètres" T={T}>
                <Settings size={24} />
              </IconBtn>
            )}
          </>
        }
      >
        {groups.length > 0 && (
          <div className="no-scrollbar overflow-x-auto" style={{ padding: "0 16px 12px" }}>
            <ButtonGroup
              T={T}
              value={active}
              onPick={(v) => setFilter(v === active ? null : v)}
              options={[[null, "Tous", found.length], ...groups.map(([name, n]) => [name, name, n])]}
            />
          </div>
        )}
      </ScreenHeader>

      <main className={`mx-auto w-full ${desktop ? "" : "max-w-5xl"}`} style={{ padding: desktop ? `12px 24px 40px ${grid ? 24 : 8}px` : `4px 16px calc(${NAV_H + 48}px + env(safe-area-inset-bottom)) ${grid ? 16 : 8}px` }}>
        {loaded && items.length === 0 && (
          <div className="flex flex-col items-center text-center gap-3 px-6" style={{ paddingTop: 72 }}>
            <Library size={48} color={T.primary} />
            <span style={{ fontSize: 18, fontWeight: 600 }}>Aucun jeu dans ta collection</span>
            <span style={{ fontSize: 14, color: T.onSurfaceVariant, lineHeight: "20px" }}>Ajoute tes jeux avec le bouton +, ou importe un fichier.</span>
            <button onClick={onImport} className="m3-btn press rounded-full px-6" style={{ height: 48, marginTop: 8, fontSize: 15, fontWeight: 600, background: T.primary, color: T.onPrimary }}>
              Importer un fichier
            </button>
          </div>
        )}
        {items.length > 0 && shown.length === 0 && (
          <p className="text-center" style={{ fontSize: 14, color: T.onSurfaceVariant, padding: "40px 16px" }}>
            Tu ne l'as pas{active ? ` sur ${active}` : ""}. Appuie sur + pour l'ajouter.
          </p>
        )}
        {grid ? (
          <div className="grid" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(30%, ${desktop ? 158 : 150}px), 1fr))`, gap: desktop ? "20px 16px" : "16px 10px" }}>
            {shown.map(({ g }) => (
              <CollectionTile key={g.id} g={g} done={finished.has(g.id)} T={T} query={dq} onEdit={onEdit} />
            ))}
          </div>
        ) : (
        <div className="mx-auto max-w-2xl flex flex-col" style={{ gap: 2 }}>
          {shown.map(({ g, forms }, i) => {
            const l = letterOf(forms);
            const first = l !== prev;
            prev = l;
            const last = i === shown.length - 1 || letterOf(shown[i + 1].forms) !== l;
            return <CollectionRow key={g.id} g={g} done={finished.has(g.id)} letter={first ? l : ""} first={first} last={last} T={T} query={dq} onEdit={onEdit} />;
          })}
        </div>
        )}
      </main>
    </div>
  );
}

// Ajout (un jeu, ou une liste collée) et modification
function CollectionSheet({ initial, items, consoles, T, onSave, onDelete, onClose }) {
  const editing = !!initial.id;
  const [name, setName] = useState(initial.name || "");
  const [cons, setCons] = useState(initial.console || "");
  const [format, setFormat] = useState(initial.format || "Physique");
  const [note, setNote] = useState(initial.note || "");
  const [cover, setCover] = useState(initial.cover);
  useEffect(() => {
    if (cover) loadCovers([cover]);
  }, [cover]);
  const names = (editing ? [name] : name.split("\n")).map((n) => n.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  const wanted = new Set(names.map((n) => searchForms(n).digits));
  const owned = items.filter((g) => g.id !== initial.id && wanted.has(searchForms(g.name).digits));
  const pick = (label, options, value, set) => (
    <>
      <span style={{ fontSize: 14, fontWeight: 600, color: T.onSurfaceVariant, marginTop: 4 }}>{label}</span>
      <PlatformChips value={value} onPick={set} T={T} presets={options} />
    </>
  );
  return (
    <div className="flex flex-col gap-3 px-6 pt-2">
      <span style={{ fontSize: 26, lineHeight: "32px", fontWeight: 700, fontVariationSettings: ROUND, marginBottom: 4 }}>{editing ? "Modifier le jeu" : "Ajouter à la collection"}</span>
      {editing ? (
        <>
          <CoverPicker name={name} cover={cover} onPick={setCover} T={T} />
          <Field value={name} onChange={setName} placeholder="Nom" T={T} />
        </>
      ) : (
        <textarea
          value={name}
          onChange={(e) => setName(e.target.value)}
          rows={3}
          placeholder={"Nom du jeu\n(ou colle une liste, un jeu par ligne)"}
          aria-label="Jeux à ajouter"
          className="rounded-2xl px-4 py-3 outline-none"
          style={{ background: T.surfaceContainerHighest, color: T.onSurface, fontSize: 16, lineHeight: "24px", resize: "none" }}
        />
      )}
      {owned.length > 0 && (
        <span className="px-1" style={{ fontSize: 13, lineHeight: "18px", color: "#FFCC80" }}>
          Déjà dans ta collection : {owned.slice(0, 3).map((g) => `${g.name}${g.console ? ` (${g.console})` : ""}`).join(", ")}
          {owned.length > 3 ? ` et ${owned.length - 3} autres` : ""}
        </span>
      )}
      {pick("Console", consoles, cons, setCons)}
      {pick("Format", FORMATS, format, (v) => v && setFormat(v))}
      {editing && <Field icon={<StickyNote size={18} color={T.onSurfaceVariant} className="shrink-0" />} value={note} onChange={setNote} placeholder="Note (ex. : prêté à un ami)" T={T} />}
      <div className="flex items-center gap-2 pt-3">
        {editing && (
          <button onClick={() => onDelete(initial)} className="m3-btn rounded-full px-4" style={{ height: 40, marginLeft: -16, fontSize: 14, fontWeight: 600, color: T.danger }}>
            Supprimer
          </button>
        )}
        <span className="flex-1" />
        <button onClick={onClose} className="m3-btn rounded-full px-4" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
          Annuler
        </button>
        <button
          onClick={() => onSave({ id: initial.id, from: initial.from, names, console: cons, format, note: note.trim() || undefined, cover })}
          disabled={!names.length || !cons}
          className="m3-btn press rounded-full px-6"
          style={{ height: 40, fontSize: 14, fontWeight: 600, background: T.primary, color: T.onPrimary, opacity: names.length && cons ? 1 : 0.4 }}
        >
          {editing ? "Enregistrer" : names.length > 1 ? `Ajouter ${names.length} jeux` : "Ajouter"}
        </button>
      </div>
    </div>
  );
}

// Grand titre qui défile, puis barre de recherche qui reste en haut
function ScreenHeader({ T, title, sub, scrolled, query, setQuery, placeholder, searchLabel, onEnter, actions, wide, onAdd, addLabel, children }) {
  const desktop = useContext(Desktop);
  const width = wide ? "max-w-5xl" : "max-w-md";
  if (desktop) {
    const rail = desktop === "rail";
    return (
      <header
        className="sticky top-0 z-30 titlebar"
        style={{ ...frosted(T, scrolled), borderBottom: `1px solid ${scrolled ? T.outlineVariant : "transparent"}` }}
      >
      <div
        className="flex items-center"
        style={{
          height: 60,
          gap: 8,
          paddingLeft: rail ? `max(24px, calc(env(titlebar-area-x, 0px) - ${RAIL_W - 12}px))` : 24,
          paddingRight: "max(20px, calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw) + 12px))",
        }}
      >
        <h1 className="m-0 truncate" style={{ fontSize: 19, fontWeight: 700, letterSpacing: "-0.2px" }}>{title}</h1>
        {sub && <span className="truncate" style={{ fontSize: 13, color: T.onSurfaceVariant, marginLeft: 4, fontVariantNumeric: "tabular-nums" }}>{sub}</span>}
        <span className="flex-1" />
        <div className="flex items-center min-w-0" style={{ width: 260, height: 34, gap: 8, padding: "0 6px 0 10px", borderRadius: 9, background: T.surfaceContainerHigh }}>
          <Search size={18} color={T.onSurfaceVariant} className="shrink-0" />
          <input
            data-fixed-field
            data-search
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label={searchLabel}
            className="flex-1 min-w-0 bg-transparent outline-none"
            style={{ color: T.onSurface, fontSize: 14 }}
          />
          {query ? (
            <button onClick={() => setQuery("")} className="flex items-center justify-center" style={{ width: 22, height: 22, color: T.onSurfaceVariant }} aria-label="Effacer">
              <X size={16} />
            </button>
          ) : (
            <span style={{ fontSize: 12, color: T.outline }}>{MAC ? "⌘F" : "Ctrl F"}</span>
          )}
        </div>
        {actions}
        <button onClick={onAdd} className="m3-btn flex items-center shrink-0" style={{ height: 34, gap: 6, padding: "0 14px 0 10px", borderRadius: 9, background: T.primary, color: T.onPrimary, fontSize: 14, fontWeight: 600 }}>
          <Plus size={18} />
          {addLabel}
        </button>
      </div>
      {rail && children && <div style={{ marginLeft: 8 }}>{children}</div>}
      </header>
    );
  }
  return (
    <>
      <div className={`mx-auto w-full ${width}`} style={{ padding: "calc(20px + env(safe-area-inset-top)) 20px 4px" }}>
        <h1 className="m-0" style={{ fontSize: 40, lineHeight: "48px", fontWeight: 700, letterSpacing: "-0.6px", fontVariationSettings: ROUND }}>{title}</h1>
        {sub && <span style={{ fontSize: 16, color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>{sub}</span>}
      </div>
      <header className="sticky top-0 z-30" style={{ ...frosted(T, scrolled), paddingTop: "env(safe-area-inset-top)" }}>
        <div className={`mx-auto w-full ${width}`}>
          <div className="flex items-center pl-4 pr-1" style={{ height: 72 }}>
            <div className="flex-1 flex items-center gap-3 rounded-full pl-5 min-w-0" style={{ height: 56, paddingRight: 8, background: T.surfaceContainerHigh }}>
              <Search size={24} color={T.onSurfaceVariant} className="shrink-0" />
              <input
                data-fixed-field
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onEnter && onEnter()}
                placeholder={placeholder}
                aria-label={searchLabel}
                className="flex-1 min-w-0 bg-transparent outline-none"
                style={{ color: T.onSurface, fontSize: 17 }}
              />
              {query && (
                <button onClick={() => setQuery("")} className="m3-btn shrink-0 rounded-full flex items-center justify-center" style={{ width: 40, height: 40, color: T.onSurfaceVariant }} aria-label="Effacer">
                  <X size={22} />
                </button>
              )}
            </div>
            {actions}
          </div>
          {children}
        </div>
      </header>
    </>
  );
}

const frosted = (T, on) => ({
  background: on ? glass(T.surface, 0.72) : T.surface,
  backdropFilter: on ? "blur(24px) saturate(1.4)" : "none",
  WebkitBackdropFilter: on ? "blur(24px) saturate(1.4)" : "none",
});

// Groupe de boutons reliés : le bouton choisi devient une pilule
function ButtonGroup({ options, value, onPick, T, fill }) {
  return (
    <div className="flex" style={{ gap: 2, width: fill ? "100%" : "max-content" }}>
      {options.map(([key, label, n], i) => {
        const on = key === value;
        const left = on || i === 0 ? 20 : 8;
        const right = on || i === options.length - 1 ? 20 : 8;
        return (
          <button
            key={label}
            onClick={() => onPick(key)}
            aria-pressed={on}
            className={`m3-btn morph flex items-center justify-center ${fill ? "flex-1 min-w-0" : "shrink-0"}`}
            style={{
              height: 40,
              gap: 6,
              padding: fill ? "0 6px" : "0 14px",
              fontSize: 14,
              fontWeight: 600,
              borderRadius: `${left}px ${right}px ${right}px ${left}px`,
              background: on ? T.primary : T.surfaceContainerHigh,
              color: on ? T.onPrimary : T.onSurface,
            }}
          >
            {label}
            {n !== undefined && <span style={{ opacity: 0.7, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

// Barre latérale des grands écrans
function Sidebar({ T, view, filter, groups, total, stats, missingCount, onCollection, onProgress, onMissing, onSettings, sync, rail, onToggle }) {
  const item = (key, Icon, label, n, on, go, sub) => (
    <button
      key={key}
      onClick={go}
      aria-current={on ? "page" : undefined}
      aria-label={rail ? label : undefined}
      title={rail ? (n !== null && n !== undefined ? `${label} · ${n}` : label) : undefined}
      className={`side-item w-full shrink-0 flex items-center text-left ${rail ? "justify-center" : ""}`}
      style={{ height: rail ? 40 : 34, gap: 10, padding: rail ? 0 : sub ? "0 10px 0 40px" : "0 10px", borderRadius: rail ? 10 : 8, fontSize: 14, fontWeight: on ? 600 : 500, background: on ? T.primaryContainer : undefined, color: on ? T.onPrimaryContainer : T.onSurface }}
    >
      {Icon && <Icon size={rail ? 22 : 20} color={on ? T.onPrimaryContainer : T.primary} />}
      {!rail && <span className="flex-1 min-w-0 truncate">{label}</span>}
      {!rail && n !== null && n !== undefined && <span style={{ fontSize: 12, opacity: 0.65, fontVariantNumeric: "tabular-nums" }}>{n}</span>}
    </button>
  );
  const inCollection = view === "collection";
  const toggle = (
    <button
      onClick={onToggle}
      aria-label={rail ? "Déplier la barre latérale" : "Replier la barre latérale"}
      aria-expanded={!rail}
      title={`${rail ? "Déplier" : "Replier"} (${CMD}B)`}
      className="side-item shrink-0 flex items-center justify-center"
      style={{ width: rail ? "100%" : 34, height: rail ? 40 : 34, borderRadius: 8, color: T.onSurfaceVariant }}
    >
      {rail ? <PanelOpen size={22} /> : <PanelClose size={20} />}
    </button>
  );
  return (
    <aside
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col"
      style={{ width: rail ? RAIL_W : SIDEBAR_W, boxSizing: "border-box", padding: "0 10px 12px", gap: rail ? 4 : 2, overflow: "hidden", transition: `width 240ms ${EASE}`, background: T.surfaceContainerLow, borderRight: `1px solid ${glass(T.outlineVariant, 0.6)}` }}
    >
      <div className="titlebar flex items-center shrink-0" style={{ height: rail ? "max(12px, env(titlebar-area-height, 0px))" : 60, gap: 10, paddingLeft: "max(10px, env(titlebar-area-x, 0px))" }}>
        <img src={LOGO_DATA_URI} alt="" width={26} height={26} draggable={false} style={{ borderRadius: 7, display: rail ? "none" : undefined }} />
        <span className="flex-1" style={{ fontSize: 16, fontWeight: 700, display: rail ? "none" : undefined }}>Rota</span>
        {!rail && toggle}
      </div>
      {rail && (
        <>
          <img src={LOGO_DATA_URI} alt="Rota" width={32} height={32} draggable={false} className="shrink-0" style={{ borderRadius: 9, margin: "2px auto 8px", display: "block" }} />
          {toggle}
          <div className="shrink-0" style={{ height: 6 }} />
        </>
      )}
      {item("c", Library, "Collection", total, inCollection && !filter, () => onCollection(null))}
      {!rail && groups.map(([name, n]) => item(name, null, name, n, inCollection && filter === name, () => onCollection(name), true))}
      <div style={{ height: 10 }} />
      {item("p", ListChecks, "Progression", stats.totalGames ? `${stats.pct} %` : null, view === "home", onProgress)}
      {missingCount > 0 && item("m", ShoppingBag, "Il me manque", missingCount, false, onMissing)}
      <span className="flex-1" />
      {!rail && sync && <span className="truncate" style={{ fontSize: 12, color: T.onSurfaceVariant, padding: "4px 10px" }}>{sync}</span>}
      {item("s", Settings, "Paramètres", null, view === "settings", onSettings)}
    </aside>
  );
}

// Barre d'onglets flottante, avec le bouton d'ajout à côté
function FloatingNav({ tab, onTab, onAdd, addLabel, T }) {
  return (
    <div
      className="fixed left-0 right-0 bottom-0 z-40 flex justify-center"
      style={{ gap: 12, padding: "28px 16px calc(12px + env(safe-area-inset-bottom))", pointerEvents: "none", background: "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0))" }}
    >
      <nav
        className="flex items-center rounded-full"
        style={{
          height: NAV_H,
          padding: 8,
          gap: 4,
          pointerEvents: "auto",
          background: glass(T.surfaceContainerHighest, 0.78),
          backdropFilter: "blur(24px) saturate(1.5)",
          WebkitBackdropFilter: "blur(24px) saturate(1.5)",
          boxShadow: "0 6px 20px rgba(0,0,0,0.45)",
        }}
      >
        {[
          { key: "collection", label: "Collection", Icon: Library },
          { key: "home", label: "Progression", Icon: ListChecks },
        ].map(({ key, label, Icon }) => {
          const on = tab === key;
          return (
            <button
              key={key}
              onClick={() => onTab(key)}
              aria-current={on ? "page" : undefined}
              className="m3-btn morph flex items-center"
              style={{ height: 48, gap: 8, padding: "0 16px", borderRadius: on ? 24 : 16, fontSize: 14, fontWeight: 600, background: on ? T.primaryContainer : "transparent", color: on ? T.onPrimaryContainer : T.onSurfaceVariant }}
            >
              <Icon size={20} />
              {label}
            </button>
          );
        })}
      </nav>
      {onAdd && (
        <button
          key={addLabel}
          onClick={onAdd}
          aria-label={addLabel}
          className="m3-btn morph shrink-0 flex items-center justify-center"
          style={{ width: NAV_H, height: NAV_H, borderRadius: 22, pointerEvents: "auto", background: T.primary, color: T.onPrimary, boxShadow: "0 6px 20px rgba(0,0,0,0.45)", animation: `fabIn 420ms ${SPRING}` }}
        >
          <Plus size={28} />
        </button>
      )}
    </div>
  );
}

function IconBtn({ onClick, label, T, children, size = 48 }) {
  const desktop = useContext(Desktop);
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={desktop ? label : undefined}
      className="m3-btn shrink-0 flex items-center justify-center"
      style={{ width: desktop ? 34 : size, height: desktop ? 34 : size, borderRadius: desktop ? 9 : 999, color: T.onSurfaceVariant }}
    >
      {children}
    </button>
  );
}

export default function App() {
  const [franchises, setFranchises] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [newGameInputs, setNewGameInputs] = useState({});
  const [newGameCategory, setNewGameCategory] = useState({});
  const [newGameLink, setNewGameLink] = useState({});
  const [newGamePlatform, setNewGamePlatform] = useState({});
  const [showLinkField, setShowLinkField] = useState({});
  const [showPlatformField, setShowPlatformField] = useState({});
  const [hideCompleted, setHideCompleted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dq = useDeferredValue(searchQuery);
  const [draggingId, setDraggingId] = useState(null);
  const [draggingFid, setDraggingFid] = useState(null);
  const [ghost, setGhost] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [editName, setEditName] = useState("");
  const [editLink, setEditLink] = useState("");
  const [editPlatform, setEditPlatform] = useState("");
  const [editColor, setEditColor] = useState(null);
  const [accentKey, setAccentKey] = useState("violet");
  const [view, setView] = useState("collection");
  const [tab, setTab] = useState("collection");
  const [collection, setCollection] = useState([]);
  const [collectionLoaded, setCollectionLoaded] = useState(false);
  const [collectionQuery, setCollectionQuery] = useState("");
  const [collectionFilter, setCollectionFilter] = useState(null);
  const [collectionSheet, setCollectionSheet] = useState(null);
  const [collectionGrid, setCollectionGrid] = useState(true);
  const [showMissing, setShowMissing] = useState(false);
  const [series, setSeries] = useState(null); // licence proposée depuis la collection
  const coverSearch = useRef(false);
  const [syncToken, setSyncToken] = useState("");
  const [syncInput, setSyncInput] = useState("");
  const [syncStatus, setSyncStatus] = useState({ busy: false, error: null, at: null });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [justAddedGameId, setJustAddedGameId] = useState(null);
  const [justAddedFranchiseId, setJustAddedFranchiseId] = useState(null);
  const [showPaused, setShowPaused] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState({});
  const [showAllCats, setShowAllCats] = useState({});
  const [sortMode, setSortMode] = useState("manual");
  const [randomPick, setRandomPick] = useState(null);
  const [diceFace, setDiceFace] = useState(1);
  const [rollId, setRollId] = useState(0);
  const [showRemaining, setShowRemaining] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [editNote, setEditNote] = useState("");
  const [editOwn, setEditOwn] = useState("auto");
  const [undo, setUndo] = useState(null);
  const [lastBackup, setLastBackup] = useState(null);
  const [backupSnooze, setBackupSnooze] = useState(0);
  const undoTimer = useRef(null);
  const [showCarouselPref, setShowCarouselPref] = useState(true);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [backupReminder, setBackupReminder] = useState(true);
  const [platforms, setPlatforms] = useState(PLATFORM_PRESETS);
  const [newPlatformInput, setNewPlatformInput] = useState("");
  const [openSetting, setOpenSetting] = useState(null);
  const [navDir, setNavDir] = useState("none");
  const [swipeOpenId, setSwipeOpenId] = useState(null);
  const [celebrateId, setCelebrateId] = useState(null);

  const [wallpaper, setWallpaper] = useState(null); // palette du téléphone, si elle existe
  const [followWallpaper, setFollowWallpaper] = useState(true);
  const dynamic = !!wallpaper && followWallpaper;
  const desktop = useDesktopLayout();
  const [selectedFid, setSelectedFid] = useState(null);
  const [rail, setRail] = useState(() => {
    try {
      return localStorage.getItem("rota-rail") === "1";
    } catch (e) {
      return false;
    }
  });
  const sideW = rail ? RAIL_W : SIDEBAR_W;
  function toggleRail() {
    store.set("rota-rail", rail ? "0" : "1");
    setRail(!rail);
  }

  const T = useMemo(
    () => ({ ...NEUTRAL, ...(desktop && MAC ? MAC_NEUTRAL : null), ...(ACCENTS.find((a) => a.key === accentKey) || ACCENTS[0]), ...(dynamic ? wallpaper : null) }),
    [accentKey, dynamic, wallpaper, desktop]
  );

  // Relit les couleurs à chaque retour dans l'app, au cas où le fond d'écran a changé
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("rota-wallpaper") || "null");
      if (saved && saved.primary) setWallpaper(saved);
    } catch (e) {}
    const read = async () => {
      const c = await systemColors();
      setWallpaper((prev) => (JSON.stringify(prev) === JSON.stringify(c) ? prev : c));
      store.set("rota-wallpaper", JSON.stringify(c));
    };
    read();
    const onVis = () => document.visibilityState === "visible" && read();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const franchisesRef = useRef(franchises);
  const loadedRef = useRef(false);
  const saveTimer = useRef(null);
  const fileInputRef = useRef(null);
  const itemRefs = useRef({});
  const franchiseRefs = useRef({});
  const menuButtonRefs = useRef({});
  const listRef = useRef(null);
  const ghostRef = useRef(null);
  const dragRef = useRef(null);
  const pendingRef = useRef(null);
  const justDraggedRef = useRef(0);
  const hideCompletedRef = useRef(hideCompleted);
  const showAllRef = useRef(showAllCats);
  const visibleActiveRef = useRef(new Set());
  const scrollPos = useRef({});
  const collectionRef = useRef([]);
  const syncRef = useRef({ token: "", state: { gistId: null, base: null }, running: false, again: false, timer: null });
  const swipeOpenRef = useRef(null);
  const swipingRef = useRef(false);
  hideCompletedRef.current = hideCompleted;
  showAllRef.current = showAllCats;
  swipeOpenRef.current = swipeOpenId;

  const refs = useMemo(() => ({ item: itemRefs, franchise: franchiseRefs, menuBtn: menuButtonRefs }), []);
  const detailRef = useRef({});
  const detailRefs = useMemo(() => ({ ...refs, franchise: detailRef }), [refs]);

  useEffect(() => {
    franchisesRef.current = franchises;
  }, [franchises]);

  // --- Sauvegarde regroupée, forcée quand l'app passe en arrière-plan ---
  function flushSave() {
    clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (!loadedRef.current) return;
    store.set("licences-data", JSON.stringify(franchisesRef.current));
  }
  function scheduleSave() {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flushSave, 200);
    queueSync();
  }
  function persist(next) {
    franchisesRef.current = next;
    setFranchises(next);
    scheduleSave();
  }

  function persistCollection(next) {
    collectionRef.current = next;
    setCollection(next);
    store.set("rota-collection", JSON.stringify(next));
    queueSync();
  }

  // --- Jaquettes : affiche celles qu'on connaît, cherche celles des nouveaux jeux ---
  async function findMissingCovers() {
    if (coverSearch.current) return;
    coverSearch.current = true;
    const found = new Map();
    try {
      for (const g of collectionRef.current.filter((x) => !x.cover)) {
        found.set(g.id, [g.name, await findCover(g.name, (t) => searchForms(t).digits.split(" ").filter((w) => !["the", "of", "and", "a"].includes(w)))]);
      }
    } catch (e) {} // hors connexion : nouvel essai plus tard
    coverSearch.current = false;
    if (!found.size) return;
    persistCollection(
      collectionRef.current.map((g) => {
        const hit = found.get(g.id);
        return hit && !g.cover && g.name === hit[0] ? { ...g, cover: hit[1] } : g;
      })
    );
  }

  useEffect(() => {
    if (!collectionLoaded || !collection.length) return;
    const go = async () => {
      await loadCovers(collectionRef.current.map((g) => g.cover));
      findMissingCovers();
    };
    const t = setTimeout(go, 150);
    window.addEventListener("online", go);
    return () => {
      clearTimeout(t);
      window.removeEventListener("online", go);
    };
  }, [collection, collectionLoaded]);

  // --- Synchronisation entre appareils ---
  function queueSync(delay = 1500) {
    const s = syncRef.current;
    if (!s.token) return;
    clearTimeout(s.timer);
    s.timer = setTimeout(runSync, delay);
  }

  async function runSync() {
    const s = syncRef.current;
    clearTimeout(s.timer);
    s.timer = null;
    if (!s.token || !loadedRef.current) return;
    if (s.running) {
      s.again = true;
      return;
    }
    if (dragRef.current) return queueSync();
    s.running = true;
    const token = s.token;
    setSyncStatus((x) => ({ ...x, busy: true }));
    try {
      const state = await syncOnce({
        token,
        state: s.state,
        merge: mergeSync,
        getLocal: () => ({ licences: franchisesRef.current, collection: collectionRef.current }),
        applyLocal: (d) => {
          if (s.token !== token) return;
          franchisesRef.current = d.licences;
          collectionRef.current = d.collection;
          setFranchises(d.licences);
          setCollection(d.collection);
          setUndo(null); // l'annulation remettrait l'état d'avant la synchro
          store.set("licences-data", JSON.stringify(d.licences));
          store.set("rota-collection", JSON.stringify(d.collection));
        },
      });
      if (s.token === token) {
        s.state = state;
        store.set("rota-sync-state", JSON.stringify(state));
        const at = Date.now();
        store.set("rota-sync-at", String(at));
        setSyncStatus({ busy: false, error: null, at });
      }
    } catch (e) {
      if (s.token === token) {
        const kind = (e && e.kind) || "server";
        setSyncStatus((x) => ({ ...x, busy: false, error: kind === "stale" ? x.error : kind }));
        if (kind !== "auth") queueSync(kind === "stale" ? 4000 : 30000);
      }
    }
    s.running = false;
    if (s.again) {
      s.again = false;
      queueSync(0);
    }
  }

  function connectSync() {
    const token = syncInput.trim();
    if (!token) return;
    syncRef.current.token = token;
    syncRef.current.state = { gistId: null, base: null };
    store.set("rota-sync-token", token);
    store.set("licences-data", JSON.stringify(franchisesRef.current));
    store.set("rota-collection", JSON.stringify(collectionRef.current));
    store.set("rota-sync-state", "");
    setSyncToken(token);
    setSyncInput("");
    setSyncStatus({ busy: true, error: null, at: null });
    runSync();
  }

  function disconnectSync() {
    const s = syncRef.current;
    clearTimeout(s.timer);
    s.token = "";
    s.state = { gistId: null, base: null };
    store.set("rota-sync-token", "");
    store.set("rota-sync-state", "");
    setSyncToken("");
    setSyncStatus({ busy: false, error: null, at: null });
  }

  const runSyncRef = useRef(null);
  runSyncRef.current = runSync;
  useEffect(() => {
    if (!loaded || !collectionLoaded || !syncToken) return;
    const go = () => runSyncRef.current();
    const onVis = () => (document.visibilityState === "visible" || syncRef.current.timer) && go();
    go();
    // Pendant que Rota est à l'écran, on regarde régulièrement ce que l'autre appareil a changé
    const poll = setInterval(() => document.visibilityState === "visible" && go(), 20000);
    window.addEventListener("online", go);
    window.addEventListener("focus", go);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(poll);
      window.removeEventListener("online", go);
      window.removeEventListener("focus", go);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [loaded, collectionLoaded, syncToken]);

  useEffect(() => {
    const onHide = () => {
      if (saveTimer.current) flushSave();
    };
    const onVis = () => document.visibilityState === "hidden" && onHide();
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    (async () => {
      const raw = await store.get("licences-data");
      let data = [];
      try {
        data = raw ? JSON.parse(raw) : [];
      } catch (e) {
        data = [];
      }
      const list = Array.isArray(data) ? data : [];
      franchisesRef.current = list;
      setFranchises(list);
      loadedRef.current = true;
      setLoaded(true);
    })();
    (async () => {
      let data = [];
      try {
        data = JSON.parse(await store.get("rota-collection"));
      } catch (e) {}
      if ((await store.get("rota-collection-grid")) === "0") setCollectionGrid(false);
      const token = await store.get("rota-sync-token");
      if (token) {
        const s = syncRef.current;
        s.token = token;
        try {
          const st = JSON.parse(await store.get("rota-sync-state"));
          // Données locales perdues : sans base, la synchro les récupère au lieu de les croire supprimées
          const intact = Array.isArray(data) && Array.isArray(JSON.parse(await store.get("licences-data")));
          if (st && st.gistId) s.state = { ...st, base: intact ? st.base : null };
        } catch (e) {}
        const at = Number(await store.get("rota-sync-at"));
        if (at > 0) setSyncStatus((x) => ({ ...x, at }));
        setSyncToken(token);
      }
      const list = cleanCollection(data);
      collectionRef.current = list;
      setCollection(list);
      setCollectionLoaded(true);
      if ((await store.get("rota-tab")) === "home") {
        setTab("home");
        setView("home");
      }
    })();
    (async () => {
      const v = await store.get("rota-accent");
      if (v && ACCENTS.some((a) => a.key === v)) setAccentKey(v);
      if ((await store.get("rota-follow-wallpaper")) === "0") setFollowWallpaper(false);
    })();
    (async () => {
      const v = await store.get("rota-compact");
      if (v === "1") setCompact(true);
    })();
    (async () => {
      const v = Number(await store.get("rota-last-backup"));
      if (v > 0) setLastBackup(v);
      const z = Number(await store.get("rota-backup-snooze"));
      if (z > 0) setBackupSnooze(z);
    })();
    (async () => {
      if ((await store.get("rota-carousel")) === "0") setShowCarouselPref(false);
      if ((await store.get("rota-haptics")) === "0") setHapticsOn(false);
      if ((await store.get("rota-backup-reminder")) === "0") setBackupReminder(false);
      try {
        const pl = JSON.parse((await store.get("rota-platforms")) || "null");
        if (Array.isArray(pl)) setPlatforms(pl.filter((x) => typeof x === "string"));
      } catch (e) {}
    })();
  }, []);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const s = window.scrollY > 4;
        setScrolled((prev) => (prev === s ? prev : s));
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Empêche la page de défiler pendant un glisser-déposer
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const block = (e) => {
      if ((dragRef.current || swipingRef.current) && e.cancelable) e.preventDefault();
    };
    el.addEventListener("touchmove", block, { passive: false });
    return () => el.removeEventListener("touchmove", block);
  }, [view]);

  useEffect(() => {
    hapticsEnabled = hapticsOn;
  }, [hapticsOn]);

  function toggleSetting(key, value, setter) {
    setter(value);
    store.set(key, value ? "1" : "0");
  }

  function savePlatforms(list) {
    setPlatforms(list);
    store.set("rota-platforms", JSON.stringify(list));
  }

  function addPlatform() {
    const v = newPlatformInput.trim();
    if (!v) return;
    if (!platforms.some((x) => x.toLowerCase() === v.toLowerCase())) savePlatforms([...platforms, v]);
    setNewPlatformInput("");
  }

  useEffect(() => {
    let t = null;
    const onFocus = (e) => {
      const el = e.target;
      if (!el || el.tagName !== "INPUT" || el.type === "file" || el.hasAttribute("data-fixed-field")) return;
      if (el.closest('[style*="position: fixed"]')) return;
      clearTimeout(t);
      t = setTimeout(() => {
        try {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        } catch (err) {}
      }, 350);
    };
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("focusin", onFocus);
      clearTimeout(t);
    };
  }, []);

  // Ferme les actions d'une ligne glissée quand on touche ailleurs
  useEffect(() => {
    if (!swipeOpenId) return;
    const onDown = (e) => {
      if (e.target.closest && e.target.closest(`[data-swipe-actions="${swipeOpenId}"]`)) return;
      setSwipeOpenId(null);
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, [swipeOpenId]);

  // --- Geste retour Android : ferme d'abord ce qui est ouvert, puis revient à l'accueil ---
  const backRef = useRef(null);
  backRef.current = () => {
    if (collectionSheet) return setCollectionSheet(null), true;
    if (showMissing) return setShowMissing(false), true;
    if (sheet) return setSheet(null), true;
    if (confirmDelete) return setConfirmDelete(null), true;
    if (randomPick) return setRandomPick(null), true;
    if (showOptions) return setShowOptions(false), true;
    if (swipeOpenId) return setSwipeOpenId(null), true;
    if (view === "settings") return closeSettings(), true;
    if (view === "collection") {
      if (collectionQuery || collectionFilter) return setCollectionQuery(""), setCollectionFilter(null), true;
      return false;
    }
    if (searchQuery) return setSearchQuery(""), true;
    return false;
  };
  useEffect(() => onBackButton(() => backRef.current()), []);

  useLayoutEffect(() => {
    window.scrollTo(0, view === "settings" ? 0 : scrollPos.current[view] || 0);
  }, [view]);

  function openSettings() {
    if (view === "settings") return;
    scrollPos.current[view] = window.scrollY;
    setNavDir("forward");
    setView("settings");
  }

  function closeSettings() {
    setNavDir("back");
    setView(tab);
  }

  function openTab(key) {
    if (key === view) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    scrollPos.current[view] = window.scrollY;
    setNavDir("none");
    setTab(key);
    setView(key);
    store.set("rota-tab", key);
  }

  // --- Raccourcis clavier (⌘ sur Mac, Ctrl ailleurs) ---
  const keysRef = useRef(null);
  keysRef.current = (e) => {
    if (e.key === "Escape") {
      if (backRef.current && backRef.current()) e.preventDefault();
      return;
    }
    if (!(MAC ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey) return;
    const k = e.key.toLowerCase();
    const modal = sheet || collectionSheet || showMissing || showOptions || confirmDelete || randomPick;
    const run = {
      f: () => {
        const el = document.querySelector("[data-search]");
        if (el) el.focus(), el.select();
      },
      n: () => (view === "home" ? openNewFranchise() : openAddSheet()),
      1: () => openTab("collection"),
      2: () => openTab("home"),
      ",": openSettings,
      b: toggleRail,
    }[k];
    if (!run || modal) return;
    e.preventDefault();
    run();
  };
  useEffect(() => {
    if (!desktop) return;
    const f = (e) => keysRef.current(e);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [desktop]);

  // --- Collection ---
  function saveCollectionSheet({ id, from, names, console: cons, format, note, cover }) {
    const before = collectionRef.current;
    if (id) {
      persistCollection(before.map((g) => (g.id === id ? { ...g, name: names[0], console: cons, format, note, cover } : g)));
    } else {
      const licencesBefore = franchisesRef.current;
      const { list, added } = mergeCollection(before, names.map((name) => ({ name, console: cons, format })));
      if (added) persistCollection(list);
      setCollectionQuery("");
      // Marqué « à acheter » à la main, ou nom trop différent pour être reconnu : on le note sur le jeu
      if (from) {
        const known = ownedCopies(indexCollection(list), from.licence, from.game).length > 0;
        setOwn(from.fid, from.gid, known ? undefined : "yes");
      }
      offerUndo(added ? () => {
        persistCollection(before);
        if (from) persist(licencesBefore);
      } : null, added > 1 ? `${added} jeux ajoutés` : added ? `« ${names[0]} » ajouté` : "Déjà dans ta collection");
    }
    setCollectionSheet(null);
  }

  function setOwn(fid, gid, own) {
    persist(franchisesRef.current.map((f) => (f.id !== fid ? f : { ...f, games: f.games.map((g) => (g.id === gid ? { ...g, own } : g)) })));
  }

  // Jeux tout juste achetés : la fiche d'ajout s'ouvre déjà remplie
  function addMissing(f, g) {
    const licence = searchForms(f.name);
    const has = searchForms(g.name).plain.includes(licence.plain);
    // « DMC5 » dans la licence Devil May Cry s'écrit « Devil May Cry 5 »
    const short = g.name.match(/^([a-z]{2,5})\s*(\d.*)$/i);
    const rest = short && short[1].toLowerCase() === licence.initials ? short[2] : g.name;
    setShowMissing(false);
    setCollectionSheet({ key: uid(), name: has ? g.name : `${f.name} ${rest}`, console: "", from: { fid: f.id, gid: g.id, licence: f.name, game: g.name } });
  }

  function openAddSheet() {
    setCollectionSheet({ key: uid(), name: collectionQuery.trim(), console: "" });
  }

  function deleteFromCollection(g) {
    const before = collectionRef.current;
    persistCollection(before.filter((x) => x.id !== g.id));
    offerUndo(() => persistCollection(before), `« ${g.name} » supprimé`);
    setCollectionSheet(null);
  }

  function selectAccent(key) {
    setAccentKey(key);
    setFollowWallpaper(false);
    store.set("rota-follow-wallpaper", "0");
    store.set("rota-accent", key);
  }

  function toggleCompact() {
    setCompact((c) => {
      store.set("rota-compact", c ? "0" : "1");
      return !c;
    });
  }

  // --- Export / import ---
  async function handleExport() {
    flushSave();
    const ok = await exportFile("rota-sauvegarde.json", JSON.stringify({ licences: franchisesRef.current, collection: collectionRef.current }, null, 2));
    if (ok) {
      const now = Date.now();
      setLastBackup(now);
      store.set("rota-last-backup", String(now));
    }
  }

  function snoozeBackup() {
    const until = Date.now() + 7 * 86400000;
    setBackupSnooze(until);
    store.set("rota-backup-snooze", String(until));
  }

  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        // Les sauvegardes d'avant la collection sont une simple liste de licences
        const data = Array.isArray(parsed) ? parsed : (parsed && parsed.licences) || [];
        const incoming = Array.isArray(parsed) ? [] : cleanCollection(parsed && parsed.collection);
        if (!Array.isArray(data)) throw new Error("format inconnu");
        const beforeCollection = collectionRef.current;
        const merged = mergeCollection(beforeCollection, incoming);
        const current = franchisesRef.current;
        const existingNames = new Set(current.map((f) => f.name.toLowerCase()));
        const cleaned = data
          .filter((f) => f && f.name && !existingNames.has(String(f.name).toLowerCase()))
          .map((f) => ({
            id: uid(),
            name: String(f.name),
            paused: !!f.paused,
            color: f.color && (f.color === "neutre" || LIC_COLORS.some((c) => c.key === f.color)) ? f.color : undefined,
            games: Array.isArray(f.games)
              ? f.games.map((g) => ({
                  id: uid(),
                  name: g && g.name ? String(g.name) : "Sans titre",
                  status: g && ORDER.includes(g.status) ? g.status : "todo",
                  category: normalizeCategory(g && g.category),
                  link: normalizeLink(g && g.link),
                  platform: (g && g.platform) || null,
                  note: g && g.note ? String(g.note) : undefined,
                  own: g && (g.own === "yes" || g.own === "no") ? g.own : undefined,
                  doneAt: g && g.status === "done" && Number(g.doneAt) > 0 ? Number(g.doneAt) : undefined,
                }))
              : [],
          }));
        if (cleaned.length) persist([...current, ...cleaned]);
        if (merged.added) persistCollection(merged.list);
        const parts = [
          merged.added ? `${merged.added} ${merged.added > 1 ? "jeux" : "jeu"}` : null,
          cleaned.length ? `${cleaned.length} ${cleaned.length > 1 ? "licences" : "licence"}` : null,
        ].filter(Boolean);
        if (!parts.length) return offerUndo(null, "Rien de nouveau dans ce fichier");
        offerUndo(() => {
          persist(current);
          persistCollection(beforeCollection);
        }, `Importé : ${parts.join(" et ")}`);
      } catch (err) {
        console.error("Import invalide", err);
        offerUndo(null, "Ce fichier n'est pas une sauvegarde Rota");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  // --- Barre « Annuler » (comme Gmail) ---
  function offerUndo(restore, label) {
    clearTimeout(undoTimer.current);
    setUndo({ key: uid(), restore, label });
    undoTimer.current = setTimeout(() => setUndo(null), 4500);
  }

  function doUndo() {
    if (!undo) return;
    clearTimeout(undoTimer.current);
    undo.restore();
    setUndo(null);
    buzz("light");
  }

  // --- Fête quand une licence passe à 100 % ---
  function celebrateIfDone(before, next, fid) {
    const b = before.find((f) => f.id === fid);
    const a = next.find((f) => f.id === fid);
    if (a && b && !isFullyDone(b) && isFullyDone(a)) {
      buzz("success");
      setCelebrateId(fid);
      setTimeout(() => setCelebrateId((cur) => (cur === fid ? null : cur)), 1300);
      return true;
    }
    return false;
  }

  // --- Actions sur les licences ---
  function openNewFranchise() {
    setEditName(searchQuery.trim());
    setEditColor(null);
    setSeries(null);
    setSheet({ type: "new" });
  }

  function pickSeries(x) {
    if (series && series.key === x.key) {
      setSeries(null);
      setEditName("");
      return;
    }
    setSeries({ key: x.key, games: x.games, off: [] });
    setEditName(x.name);
  }

  function addFranchise(name, color, owned = []) {
    const games = owned.map((g) => ({ id: uid(), name: g.name, status: "todo", category: "jeux", link: null, platform: null }));
    const f = { id: uid(), name, paused: false, games, color: color || undefined };
    persist([...franchisesRef.current, f]);
    setSearchQuery("");
    setExpanded((e) => ({ ...e, [f.id]: true }));
    setSelectedFid(f.id);
    setJustAddedFranchiseId(f.id);
    setTimeout(() => setJustAddedFranchiseId((cur) => (cur === f.id ? null : cur)), 400);
    setTimeout(() => {
      const el = franchiseRefs.current[f.id];
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }

  function duplicateFranchise(f) {
    const list = franchisesRef.current;
    const copy = { id: uid(), name: `${f.name} (copie)`, paused: false, color: f.color, games: f.games.map((g) => ({ ...g, id: uid(), status: "todo" })) };
    const idx = list.findIndex((fr) => fr.id === f.id);
    const next = [...list];
    next.splice(idx + 1, 0, copy);
    persist(next);
    setJustAddedFranchiseId(copy.id);
    setTimeout(() => setJustAddedFranchiseId((cur) => (cur === copy.id ? null : cur)), 400);
  }

  function togglePause(id) {
    persist(franchisesRef.current.map((f) => (f.id === id ? { ...f, paused: !f.paused } : f)));
  }

  function openRename(f) {
    setEditName(f.name);
    setEditColor(f.color || licColor(f, T).key);
    setSheet({ type: "rename", fid: f.id });
  }

  function openEditGame(fid, g) {
    setSwipeOpenId(null);
    setEditName(g.name);
    setEditLink(g.link || "");
    setEditPlatform(g.platform || "");
    setEditNote(g.note || "");
    setEditOwn(g.own || "auto");
    setSheet({ type: "editGame", fid, gid: g.id, category: normalizeCategory(g.category) });
  }

  function commitSheet() {
    if (!sheet) return;
    const name = editName.trim();
    if (!name) {
      setSheet(null);
      return;
    }
    if (sheet.type === "new") {
      addFranchise(name, editColor, series ? series.games.filter((g) => !series.off.includes(g.id)) : []);
    } else if (sheet.type === "rename") {
      persist(franchisesRef.current.map((f) => (f.id === sheet.fid ? { ...f, name, color: editColor || f.color } : f)));
    } else {
      const link = normalizeLink(editLink.trim());
      const platform = editPlatform.trim();
      persist(
        franchisesRef.current.map((f) =>
          f.id !== sheet.fid ? f : { ...f, games: f.games.map((g) => (g.id === sheet.gid ? { ...g, name, link: link || null, platform: platform || null, note: editNote.trim() || undefined, own: editOwn === "auto" ? undefined : editOwn } : g)) }
        )
      );
    }
    setSheet(null);
  }

  function confirmDeleteNow() {
    if (!confirmDelete) return;
    const before = franchisesRef.current;
    offerUndo(
      () => persist(before),
      confirmDelete.type === "all"
        ? "Toutes les licences ont été effacées"
        : confirmDelete.type === "franchise"
        ? `Licence « ${confirmDelete.label} » supprimée`
        : `« ${confirmDelete.label} » supprimé`
    );
    if (confirmDelete.type === "all") {
      persist([]);
    } else if (confirmDelete.type === "franchise") {
      persist(franchisesRef.current.filter((f) => f.id !== confirmDelete.franchiseId));
    } else {
      persist(
        franchisesRef.current.map((f) =>
          f.id === confirmDelete.franchiseId ? { ...f, games: f.games.filter((g) => g.id !== confirmDelete.gameId) } : f
        )
      );
    }
    setConfirmDelete(null);
  }

  // --- Actions sur les jeux ---
  function addGame(fid) {
    const name = (newGameInputs[fid] || "").trim();
    if (!name) return;
    const category = newGameCategory[fid] || "jeux";
    const link = normalizeLink((newGameLink[fid] || "").trim());
    const platform = category === "jeux" ? (newGamePlatform[fid] || "").trim() : "";
    const newId = uid();
    persist(
      franchisesRef.current.map((f) =>
        f.id === fid ? { ...f, games: [...f.games, { id: newId, name, status: "todo", category, link: link || null, platform: platform || null }] } : f
      )
    );
    setNewGameInputs((s) => ({ ...s, [fid]: "" }));
    setNewGameLink((s) => ({ ...s, [fid]: "" }));
    setNewGamePlatform((s) => ({ ...s, [fid]: "" }));
    setShowLinkField((s) => ({ ...s, [fid]: false }));
    setShowPlatformField((s) => ({ ...s, [fid]: false }));
    setCollapsedCategories((s) => ({ ...s, [`${fid}:${category}`]: false }));
    setShowAllCats((s) => ({ ...s, [`${fid}:${category}`]: true }));
    setJustAddedGameId(newId);
    setTimeout(() => setJustAddedGameId((cur) => (cur === newId ? null : cur)), 400);
  }

  function duplicateGame(fid, gid) {
    setSwipeOpenId(null);
    let newId = null;
    persist(
      franchisesRef.current.map((f) => {
        if (f.id !== fid) return f;
        const idx = f.games.findIndex((g) => g.id === gid);
        if (idx === -1) return f;
        newId = uid();
        const games = [...f.games];
        games.splice(idx + 1, 0, withStatus({ ...f.games[idx], id: newId }, "todo"));
        return { ...f, games };
      })
    );
    if (newId) {
      const id = newId;
      setJustAddedGameId(id);
      setTimeout(() => setJustAddedGameId((cur) => (cur === id ? null : cur)), 400);
    }
  }

  function cycleStatus(fid, gid) {
    const list = franchisesRef.current;
    let label = "";
    const next = list.map((f) =>
      f.id !== fid
        ? f
        : {
            ...f,
            games: f.games.map((g) => {
              if (g.id !== gid) return g;
              const st = ORDER[(ORDER.indexOf(g.status) + 1) % ORDER.length];
              label = `${g.name} : ${STATUS_LABEL[st]}`;
              return withStatus(g, st);
            }),
          }
    );
    persist(next);
    if (!celebrateIfDone(list, next, fid)) buzz("light");
  }

  // Termine l'élément en cours (ou celui donné) et lance le suivant
  function advanceFranchise(fid, gid) {
    const list = franchisesRef.current;
    const f = list.find((fr) => fr.id === fid);
    if (!f) return;
    const current = gid ? f.games.find((g) => g.id === gid) : nextStep(f.games);
    if (!current) return;
    const followUp = followUpOf(f.games, current.id);
    const othersPlaying = f.games.some((g) => g.status === "playing" && g.id !== current.id);
    const games = f.games.map((g) => {
      if (g.id === current.id) return withStatus(g, "done");
      if (followUp && !othersPlaying && g.id === followUp.id) return withStatus(g, "playing");
      return g;
    });
    const next = list.map((fr) => (fr.id === fid ? { ...fr, games } : fr));
    persist(next);
    if (!celebrateIfDone(list, next, fid)) buzz("light");
  }

  // --- Glisser-déposer (appui long) et glisser latéral ---
  function cancelPending() {
    if (pendingRef.current) {
      clearTimeout(pendingRef.current.timer);
      pendingRef.current.cleanup();
    }
  }

  function startPending(e, onActivate, onSwipe) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest("[data-no-drag]")) return;
    if (dragRef.current || swipingRef.current) return;
    cancelPending();
    const sx = e.clientX;
    const sy = e.clientY;
    const pid = e.pointerId;
    const el = e.currentTarget;
    function cleanup() {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      pendingRef.current = null;
    }
    const timer = setTimeout(() => {
      cleanup();
      try {
        el.setPointerCapture(pid);
      } catch (err) {}
      onActivate(sy);
      if (!dragRef.current) return;
      const onMove = (ev) => {
        if (ev.pointerId === pid) dragMove(ev);
      };
      const onUp = (ev) => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        dragEnd();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      buzz("light");
    }, 350);
    function mv(ev) {
      if (ev.pointerId !== pid) return;
      const dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (onSwipe && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        clearTimeout(timer);
        cleanup();
        onSwipe(el, sx, pid);
        return;
      }
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        clearTimeout(timer);
        cleanup();
      }
    }
    function end(ev) {
      if (ev.pointerId !== pid) return;
      clearTimeout(timer);
      cleanup();
    }
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    pendingRef.current = { timer, cleanup };
  }

  // Glisser une ligne : à droite = statut suivant, à gauche = Modifier / Dupliquer / Supprimer
  function beginSwipe(el, sx, pid, fid, g) {
    const wrap = el.parentNode;
    const base = swipeOpenRef.current === g.id ? SWIPE_OPEN : 0;
    if (swipeOpenRef.current && swipeOpenRef.current !== g.id) setSwipeOpenId(null);
    try {
      el.setPointerCapture(pid);
    } catch (err) {}
    swipingRef.current = true;
    el.style.transition = "none";
    let last = base;
    let armed = false;
    const mv = (ev) => {
      if (ev.pointerId !== pid) return;
      let x = base + (ev.clientX - sx);
      x = Math.max(SWIPE_OPEN - 24, Math.min(150, x));
      last = x;
      el.style.transform = `translateX(${x}px)`;
      wrap.dataset.dir = x > 0 ? "right" : "left";
      const nowArmed = x > 80 || x < -70;
      if (nowArmed && !armed) buzz("light");
      armed = nowArmed;
    };
    const up = (ev) => {
      if (ev.pointerId !== pid) return;
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      swipingRef.current = false;
      justDraggedRef.current = Date.now();
      el.style.transition = `transform 260ms ${EASE}`;
      if (last > 80) {
        el.style.transform = "translateX(0px)";
        setSwipeOpenId(null);
        cycleStatus(fid, g.id);
        setTimeout(() => {
          if (swipeOpenRef.current !== g.id) delete wrap.dataset.dir;
        }, 270);
      } else if (last < -70) {
        el.style.transform = `translateX(${SWIPE_OPEN}px)`;
        wrap.dataset.dir = "left";
        setSwipeOpenId(g.id);
      } else {
        el.style.transform = "translateX(0px)";
        setSwipeOpenId(null);
        setTimeout(() => {
          if (swipeOpenRef.current !== g.id) delete wrap.dataset.dir;
        }, 270);
      }
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  function gameDown(e, fid, catKey, g) {
    startPending(
      e,
      (sy) => {
        const row = itemRefs.current[g.id];
        const box = row ? row.children[1] : null;
        const r = box ? box.getBoundingClientRect() : null;
        const f = franchisesRef.current.find((x) => x.id === fid);
        dragRef.current = { type: "game", fid, catKey, id: g.id, startY: sy };
        setDraggingId(g.id);
        setSwipeOpenId(null);
        if (r && f) setGhost({ type: "game", name: g.name, status: g.status, lc: licColor(f, T), left: r.left, top: r.top, width: r.width, height: r.height });
      },
      (el, sx, pid) => beginSwipe(el, sx, pid, fid, g)
    );
  }

  function franchiseDown(e, f) {
    startPending(e, (sy) => {
      const card = franchiseRefs.current[f.id];
      const header = card ? card.querySelector('[role="button"]') : null;
      const r = header ? header.getBoundingClientRect() : null;
      dragRef.current = { type: "franchise", id: f.id, startY: sy };
      setDraggingFid(f.id);
      if (r) setGhost({ type: "franchise", name: f.name, ratio: completionPct(f), lc: licColor(f, T), left: r.left, top: r.top, width: r.width, height: r.height });
    });
  }

  function visibleGameIds(f, catKey) {
    return visibleCatItems(f, catKey, hideCompletedRef.current, !!showAllRef.current[`${f.id}:${catKey}`]).items.map((g) => g.id);
  }

  function targetIndex(otherIds, getEl, y) {
    let k = 0;
    for (const id of otherIds) {
      const el = getEl(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top + r.height / 2 < y) k++;
    }
    return k;
  }

  function insertAmong(rest, moved, visibleOthers, k) {
    if (visibleOthers.length === 0) return null;
    let at;
    if (k < visibleOthers.length) at = rest.findIndex((x) => x.id === visibleOthers[k]);
    else at = rest.findIndex((x) => x.id === visibleOthers[visibleOthers.length - 1]) + 1;
    if (at < 0) return null;
    const out = [...rest];
    out.splice(at, 0, moved);
    return out;
  }

  function dragMove(e) {
    const d = dragRef.current;
    if (!d) return;
    const id = d.id;
    const dy = e.clientY - d.startY;
    if (ghostRef.current) ghostRef.current.style.transform = `translate3d(0, ${dy}px, 0)`;
    const list = franchisesRef.current;

    if (d.type === "game") {
      const f = list.find((x) => x.id === d.fid);
      if (!f) return;
      const visible = visibleGameIds(f, d.catKey);
      const others = visible.filter((x) => x !== id);
      const k = targetIndex(others, (x) => itemRefs.current[x], e.clientY);
      if (k === visible.indexOf(id)) return;
      const catItems = f.games.filter((g) => normalizeCategory(g.category) === d.catKey);
      const moved = catItems.find((g) => g.id === id);
      const reordered = insertAmong(catItems.filter((g) => g.id !== id), moved, others, k);
      if (!reordered) return;
      const games = CATEGORIES.flatMap((c) => (c.key === d.catKey ? reordered : f.games.filter((g) => normalizeCategory(g.category) === c.key)));
      const next = list.map((x) => (x.id === d.fid ? { ...x, games } : x));
      franchisesRef.current = next;
      setFranchises(next);
    } else {
      const visibleSet = visibleActiveRef.current;
      const visible = list.filter((f) => visibleSet.has(f.id)).map((f) => f.id);
      const others = visible.filter((x) => x !== id);
      const k = targetIndex(others, (x) => franchiseRefs.current[x], e.clientY);
      if (k === visible.indexOf(id)) return;
      const moved = list.find((f) => f.id === id);
      const next = insertAmong(list.filter((f) => f.id !== id), moved, others, k);
      if (!next) return;
      franchisesRef.current = next;
      setFranchises(next);
    }
  }

  function dragEnd() {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;
    justDraggedRef.current = Date.now();
    setDraggingId(null);
    setDraggingFid(null);
    setGhost(null);
    scheduleSave();
  }

  // --- Dé / navigation ---
  function goToItem(fid, gid) {
    setSelectedFid(fid);
    setRandomPick(null);
    setExpanded((e) => ({ ...e, [fid]: true }));
    const game = franchisesRef.current.find((f) => f.id === fid)?.games.find((g) => g.id === gid);
    if (game) {
      const ck = `${fid}:${normalizeCategory(game.category)}`;
      setCollapsedCategories((s) => ({ ...s, [ck]: false }));
      setShowAllCats((s) => ({ ...s, [ck]: true }));
    }
    setTimeout(() => {
      const el = itemRefs.current[gid];
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 340);
  }

  function pickRandom() {
    setDiceFace(Math.floor(Math.random() * 6) + 1);
    setRollId((id) => id + 1);
    const candidates = [];
    franchisesRef.current.forEach((f) => {
      if (f.paused) return;
      f.games.forEach((g) => {
        if (g.status === "todo") candidates.push({ franchiseId: f.id, franchiseName: f.name, gameId: g.id, gameName: g.name });
      });
    });
    setRandomPick(candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : { empty: true });
  }

  // --- Données dérivées ---
  const stats = useMemo(() => {
    let totalGames = 0;
    let totalDone = 0;
    for (const f of franchises) {
      totalGames += f.games.length;
      totalDone += f.games.filter((g) => g.status === "done").length;
    }
    return { totalGames, totalDone, pct: totalGames ? Math.round((totalDone / totalGames) * 100) : 0 };
  }, [franchises]);

  const catStats = useMemo(
    () =>
      CATEGORIES.map((c) => {
        const items = franchises.flatMap((f) => f.games.filter((g) => normalizeCategory(g.category) === c.key));
        return { ...c, total: items.length, done: items.filter((g) => g.status === "done").length };
      }),
    [franchises]
  );

  const { activeFranchises, pausedFranchises, searchedCount } = useMemo(() => {
    const q = dq.trim().toLowerCase();
    const searched = q ? franchises.filter((f) => f.name.toLowerCase().includes(q) || f.games.some((g) => g.name.toLowerCase().includes(q))) : franchises;
    const active = searched.filter((f) => !f.paused);
    const sorted =
      sortMode === "alpha"
        ? [...active].sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }))
        : sortMode === "completion"
        ? [...active].sort((a, b) => completionPct(b) - completionPct(a))
        : active;
    return { activeFranchises: sorted, pausedFranchises: searched.filter((f) => f.paused), searchedCount: searched.length };
  }, [franchises, dq, sortMode]);

  const links = useMemo(() => linkAll(franchises, collection, (g) => normalizeCategory(g.category) === "jeux"), [franchises, collection]);
  const missing = useMemo(
    () =>
      collection.length
        ? franchises
            .filter((f) => !f.paused)
            .map((f) => ({ f, games: f.games.filter((g) => g.status !== "done" && links.games.get(g.id)?.state === "missing") }))
            .filter((x) => x.games.length)
        : [],
    [franchises, collection, links]
  );
  const missingCount = missing.reduce((n, x) => n + x.games.length, 0);
  const collectionGroups = useMemo(() => {
    const m = new Map();
    collection.forEach((g) => m.set(consoleGroup(g.console), (m.get(consoleGroup(g.console)) || 0) + 1));
    return [...m].sort((a, b) => groupRank(a[0]) - groupRank(b[0]) || a[0].localeCompare(b[0]));
  }, [collection]);
  const suggestions = useMemo(() => suggestSeries(collection, franchises), [collection, franchises]);

  const playingItems = useMemo(() => {
    const out = [];
    for (const f of franchises) {
      if (f.paused) continue;
      for (const g of flatten(f.games)) {
        if (g.status === "playing") out.push({ f, g, follow: followUpOf(f.games, g.id) });
      }
    }
    return out;
  }, [franchises]);

  visibleActiveRef.current = new Set(activeFranchises.map((f) => f.id));

  function toggleAll() {
    const anyOpen = activeFranchises.some((f) => expanded[f.id]);
    const next = {};
    activeFranchises.forEach((f) => (next[f.id] = !anyOpen));
    setExpanded((e) => ({ ...e, ...next }));
  }

  // --- Actions stables passées aux cartes ---
  const actRef = useRef(null);
  actRef.current = {
    select: (fid) => {
      if (Date.now() - justDraggedRef.current < 400) return;
      setSelectedFid(fid);
    },
    toggleExpand: (fid) => {
      if (Date.now() - justDraggedRef.current < 400) return;
      setExpanded((e) => ({ ...e, [fid]: !e[fid] }));
    },
    toggleRemaining: () => setShowRemaining((v) => !v),
    toggleCategory: (fid, catKey) => setCollapsedCategories((s) => ({ ...s, [`${fid}:${catKey}`]: !s[`${fid}:${catKey}`] })),
    toggleShowAll: (fid, catKey) => setShowAllCats((s) => ({ ...s, [`${fid}:${catKey}`]: !s[`${fid}:${catKey}`] })),
    franchiseDown,
    gameDown,
    cycle: cycleStatus,
    advance: (fid) => advanceFranchise(fid),
    editGame: openEditGame,
    duplicateGame,
    askDeleteGame: (fid, g) => {
      setSwipeOpenId(null);
      setConfirmDelete({ type: "game", franchiseId: fid, gameId: g.id, label: g.name });
    },
    addGame,
    setNewGameInput: (fid, v) => setNewGameInputs((s) => ({ ...s, [fid]: v })),
    setNewGameCat: (fid, v) => setNewGameCategory((s) => ({ ...s, [fid]: v })),
    setNewGameLink: (fid, v) => setNewGameLink((s) => ({ ...s, [fid]: v })),
    setNewGamePlatform: (fid, v) => setNewGamePlatform((s) => ({ ...s, [fid]: v })),
    toggleLinkField: (fid) => setShowLinkField((s) => ({ ...s, [fid]: !s[fid] })),
    togglePlatformField: (fid) => setShowPlatformField((s) => ({ ...s, [fid]: !s[fid] })),
    rename: openRename,
    duplicateFranchise,
    togglePause,
    askDeleteFranchise: (f) => setConfirmDelete({ type: "franchise", franchiseId: f.id, label: f.name }),
  };
  const editCollectionItem = useMemo(() => (g) => setCollectionSheet({ ...g, key: g.id }), []);
  const act = useMemo(() => new Proxy({}, { get: (_, k) => (...a) => actRef.current[k](...a) }), []);

  function cardProps(f, draggable, mode) {
    const has = (id) => !!id && f.games.some((g) => g.id === id);
    const flag = (map) => CATEGORIES.map((c) => (map[`${f.id}:${c.key}`] ? "1" : "0")).join("");
    return {
      f,
      draggable,
      T,
      query: dq,
      hideCompleted,
      showRemaining,
      isExpanded: !!expanded[f.id],
      newGameInput: newGameInputs[f.id] || "",
      newGameCat: newGameCategory[f.id] || "jeux",
      newGameLink: newGameLink[f.id] || "",
      newGamePlatform: newGamePlatform[f.id] || "",
      showLink: !!showLinkField[f.id],
      showPlatform: !!showPlatformField[f.id],
      collapsedKey: flag(collapsedCategories),
      showAllKey: flag(showAllCats),
      draggingId: has(draggingId) ? draggingId : null,
      justAddedGameId: has(justAddedGameId) ? justAddedGameId : null,
      justAdded: justAddedFranchiseId === f.id,
      isDraggingFranchise: draggingFid === f.id,
      swipeOpenId: has(swipeOpenId) ? swipeOpenId : null,
      celebrate: celebrateId === f.id,
      compact,
      platforms,
      ownKey: collection.length ? JSON.stringify(f.games.filter((g) => links.games.has(g.id)).map((g) => [g.id, ownLabel(links.games.get(g.id))])) : "",
      mode,
      selected: mode === "row" && !!detail && detail.id === f.id,
      act,
      refs: mode === "detail" ? detailRefs : refs,
    };
  }

  // Grand écran : la licence choisie s'affiche à droite de la liste
  const pool = [...activeFranchises, ...pausedFranchises];
  const detail = desktop ? pool.find((f) => f.id === selectedFid) || pool.find((f) => f.games.some((g) => g.status === "playing")) || pool[0] || null : null;

  const DiceIcon = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6][diceFace - 1];
  const sheetFranchise = sheet ? franchises.find((f) => f.id === sheet.fid) : null;
  const showCarousel = showCarouselPref && playingItems.length > 0 && !dq.trim();

  return (
    <Desktop.Provider value={desktop && (rail ? "rail" : "full")}>
    <div className={`rota-root min-h-screen ${desktop ? "desk" : "w-full"}`} style={{ background: T.surface, color: T.onSurface, fontFamily: FONT, overflowX: desktop ? "clip" : "hidden", marginLeft: desktop ? sideW : 0, width: desktop ? "auto" : undefined, transition: desktop ? `margin-left 240ms ${EASE}` : undefined }}>
      <style>{`
        html, body { background: ${T.surface}; margin: 0; -webkit-tap-highlight-color: transparent; overscroll-behavior-y: none; }
        .rota-root { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-font-smoothing: antialiased; }
        .rota-root input, .rota-root textarea { -webkit-user-select: text; user-select: text; font-family: inherit; }
        .rota-root button { -webkit-tap-highlight-color: transparent; font-family: inherit; }
        input::placeholder, textarea::placeholder { color: ${T.onSurfaceVariant}; opacity: 0.7; }
        .m3-btn { position: relative; overflow: hidden; isolation: isolate; }
        .m3-btn::after { content: ""; position: absolute; inset: 0; background: currentColor; opacity: 0; transition: opacity 200ms ease; pointer-events: none; border-radius: inherit; }
        .m3-btn:active::after { opacity: 0.12; transition-duration: 40ms; }
        @media (hover: hover) { .m3-btn:hover::after { opacity: 0.08; } }
        .press { transition: transform 120ms ease; }
        .press:active { transform: scale(0.96); }
        .side-item:hover:not([aria-current]) { background: rgba(255,255,255,0.06); }
        .titlebar { -webkit-app-region: drag; app-region: drag; }
        .titlebar button, .titlebar input { -webkit-app-region: no-drag; app-region: no-drag; }
        .on-hover { opacity: 0; transition: opacity 120ms ease; }
        .row-main:hover .on-hover, .row-main:focus-within .on-hover { opacity: 1; }
        .desk .tile:hover .cover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.55); }
        .desk button { cursor: pointer; }
        .desk button:focus-visible, .desk [role="button"]:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; }
        .morph { transition: border-radius 320ms ${SPRING}, background-color 200ms ease, color 200ms ease, transform 320ms ${SPRING}; }
        .morph:active { transform: scale(0.97); }
        .tile .cover { transition: border-radius 360ms ${SPRING}, transform 360ms ${SPRING}; }
        .tile:active .cover { border-radius: 32px !important; transform: scale(0.95); }
        @keyframes fabIn { from { opacity: 0; transform: scale(0.4) rotate(-45deg); } to { opacity: 1; transform: none; } }
        .swipe-layer { opacity: 0; pointer-events: none; }
        [data-dir="right"] > .swipe-status { opacity: 1; }
        [data-dir="left"] > .swipe-actions { opacity: 1; pointer-events: auto; }
        .sync-spin { animation: syncSpin 900ms linear infinite; }
        @keyframes syncSpin { to { transform: rotate(360deg); } }
        .wave-move { animation: waveMove 1.4s linear infinite; }
        @keyframes waveMove { from { background-position-x: 0; } to { background-position-x: 16px; } }
        .node-pulse { animation: nodePulse 2.2s ease-in-out infinite; }
        @keyframes nodePulse { 0%, 100% { box-shadow: 0 0 0 4px var(--halo); } 50% { box-shadow: 0 0 0 7px var(--halo); } }
        .burst { animation: burst 900ms ${EASE} forwards; opacity: 0; }
        @keyframes burst { 0% { opacity: 1; transform: translate(0,0) scale(0.4); } 70% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1); } }
        @keyframes snackIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.88); } to { opacity: 1; transform: scale(1); } }
        @keyframes diceRoll { 0% { transform: rotate(0deg) scale(0.5); opacity: 0.4; } 60% { transform: rotate(300deg) scale(1.15); opacity: 1; } 100% { transform: rotate(360deg) scale(1); } }
        @keyframes itemIn { from { opacity: 0; transform: translateY(-6px) scale(0.98); } to { opacity: 1; transform: none; } }
        @keyframes viewIn { from { opacity: 0; transform: translate3d(32px,0,0); } to { opacity: 1; transform: none; } }
        @keyframes viewBack { from { opacity: 0; transform: translate3d(-32px,0,0); } to { opacity: 1; transform: none; } }
        @keyframes homeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes liftIn { from { transform: scale(1); box-shadow: 0 0 0 rgba(0,0,0,0); } to { transform: scale(1.03); box-shadow: 0 12px 32px rgba(0,0,0,0.6); } }
        .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) { .rota-root *, .rota-root *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; } }
      `}</style>

      {view === "collection" ? (
        <div key="collection" style={{ animation: "homeIn 240ms ease" }}>
          <CollectionView
            items={collection}
            loaded={collectionLoaded}
            T={T}
            scrolled={scrolled}
            query={collectionQuery}
            setQuery={setCollectionQuery}
            filter={collectionFilter}
            setFilter={setCollectionFilter}
            onEdit={editCollectionItem}
            onImport={() => fileInputRef.current && fileInputRef.current.click()}
            onSettings={openSettings}
            grid={collectionGrid}
            finished={links.finished}
            onAdd={openAddSheet}
            onToggleGrid={() => toggleSetting("rota-collection-grid", !collectionGrid, setCollectionGrid)}
          />
        </div>
      ) : view === "home" ? (
        <div key="home" style={{ animation: navDir === "back" ? `viewBack 320ms ${EASE}` : "homeIn 240ms ease" }}>
          <ScreenHeader
            T={T}
            title="Progression"
            sub={stats.totalGames ? `${stats.totalDone} sur ${stats.totalGames} terminés · ${stats.pct} %` : null}
            scrolled={scrolled}
            query={searchQuery}
            setQuery={setSearchQuery}
            placeholder="Rechercher"
            searchLabel="Rechercher une licence"
            onAdd={openNewFranchise}
            addLabel="Nouvelle licence"
            actions={
              <>
                <span className="relative flex">
                  <IconBtn onClick={() => setShowOptions(true)} label="Affichage et tri" T={T}>
                    <SlidersHorizontal size={24} />
                  </IconBtn>
                  {(sortMode !== "manual" || hideCompleted || compact) && (
                    <span style={{ position: "absolute", top: 10, right: 10, width: 8, height: 8, borderRadius: 4, background: T.primary, pointerEvents: "none" }} />
                  )}
                </span>
                {!desktop && (
                  <IconBtn onClick={openSettings} label="Paramètres" T={T}>
                    <Settings size={24} />
                  </IconBtn>
                )}
              </>
            }
          />

          <main
            className={desktop ? "w-full" : "mx-auto w-full max-w-md px-4"}
            style={desktop ? { boxSizing: "border-box", padding: "8px 24px 40px" } : { paddingBottom: `calc(${NAV_H + 48}px + env(safe-area-inset-bottom))` }}
          >
            {loaded && backupReminder && !syncToken && (franchises.length > 0 || collection.length > 0) && (!lastBackup || daysSince(lastBackup) >= 30) && Date.now() > backupSnooze && (
              <div className="flex items-center gap-3 mt-1" style={{ borderRadius: 24, background: T.surfaceContainer, padding: "10px 6px 10px 18px" }}>
                <AlertCircle size={20} color={T.primary} className="shrink-0" />
                <div className="flex flex-col flex-1 min-w-0">
                  <span style={{ fontSize: 14, fontWeight: 600 }}>Pense à sauvegarder</span>
                  <span style={{ fontSize: 12, color: T.onSurfaceVariant }}>
                    {lastBackup ? `Dernière sauvegarde ${sinceLabel(lastBackup)}` : "Aucune sauvegarde pour l'instant"}
                  </span>
                </div>
                <button onClick={handleExport} className="m3-btn shrink-0 rounded-full px-3" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
                  Sauvegarder
                </button>
                <button onClick={snoozeBackup} aria-label="Plus tard" className="m3-btn shrink-0 rounded-full flex items-center justify-center" style={{ width: 40, height: 40, color: T.onSurfaceVariant }}>
                  <X size={18} />
                </button>
              </div>
            )}

            {!desktop && missingCount > 0 && !dq.trim() && (
              <button
                onClick={() => setShowMissing(true)}
                className="m3-btn morph w-full flex items-center text-left"
                style={{ marginTop: 8, minHeight: 64, gap: 14, padding: "8px 14px 8px 12px", borderRadius: 24, background: T.surfaceContainer, color: T.onSurface }}
              >
                <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, background: T.primaryContainer, color: T.onPrimaryContainer }}>
                  <ShoppingBag size={22} />
                </span>
                <span className="flex flex-col flex-1 min-w-0">
                  <span style={{ fontSize: 16, fontWeight: 600, lineHeight: "22px" }}>Il me manque</span>
                  <span style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>
                    {missingCount} {missingCount > 1 ? "jeux" : "jeu"} pour finir {missing.length > 1 ? `${missing.length} licences` : missing[0].f.name}
                  </span>
                </span>
                <ChevronRight size={24} color={T.onSurfaceVariant} />
              </button>
            )}

            {/* En cours : carrousel */}
            {showCarousel && (
              <>
                <div className="flex items-baseline gap-2 px-1" style={{ marginTop: desktop ? 12 : 24, marginBottom: 12 }}>
                  <span style={{ fontSize: desktop ? 17 : 24, fontWeight: 700, letterSpacing: "-0.2px", fontVariationSettings: ROUND }}>En cours</span>
                  <span style={{ fontSize: 15, color: T.onSurfaceVariant }}>{playingItems.length}</span>
                </div>
                <div className={desktop ? "grid" : "no-scrollbar flex overflow-x-auto"} style={desktop ? { gap: 12, gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" } : { gap: 12, margin: "0 -16px", padding: "0 16px", scrollSnapType: "x mandatory", scrollPaddingLeft: 16 }}>
                  {playingItems.map(({ f, g, follow }) => {
                    const lc = licColor(f, T);
                    const CatIcon = (CATEGORIES.find((c) => c.key === normalizeCategory(g.category)) || CATEGORIES[0]).Icon;
                    const doneCount = f.games.filter((x) => x.status === "done").length;
                    return (
                      <div
                        key={g.id}
                        role="button"
                        onClick={() => goToItem(f.id, g.id)}
                        className="m3-btn shrink-0 flex flex-col"
                        style={{
                          width: desktop ? "auto" : playingItems.length === 1 ? "100%" : "min(286px, 80vw)",
                          minHeight: desktop ? 116 : compact ? 128 : 148,
                          boxSizing: "border-box",
                          borderRadius: desktop ? 18 : 28,
                          background: lc.c2,
                          padding: desktop ? 16 : 20,
                          gap: 6,
                          scrollSnapAlign: "start",
                          cursor: "pointer",
                          color: lc.text,
                        }}
                      >
                        <div className="flex items-center gap-2 min-w-0" style={{ color: lc.accent, fontSize: 13, fontWeight: 600 }}>
                          <CatIcon size={16} className="shrink-0" />
                          <span className="truncate">{f.name}</span>
                        </div>
                        <span style={{ fontSize: 20, fontWeight: 700, lineHeight: "26px", flex: "1 1 auto", overflowWrap: "anywhere" }}>{g.name}</span>
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex-1 min-w-0" style={{ fontSize: 12, lineHeight: "16px", opacity: 0.85 }}>
                            {doneCount}/{f.games.length} · {follow ? `Ensuite : ${follow.name}` : "Dernier de la liste"}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              advanceFranchise(f.id, g.id);
                            }}
                            className="m3-btn press shrink-0 flex items-center rounded-full"
                            style={{ height: 40, padding: "0 16px", gap: 6, background: lc.accent, color: lc.on, fontSize: 14, fontWeight: 600 }}
                          >
                            <Check size={16} strokeWidth={2.6} />
                            Terminé
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {loaded && franchises.length === 0 && (
              <div className="flex flex-col items-center text-center gap-3 px-6" style={{ paddingTop: 72 }}>
                <img src={LOGO_DATA_URI} alt="" width={64} height={64} draggable={false} style={{ borderRadius: 18, opacity: 0.9 }} />
                <span style={{ fontSize: 18, fontWeight: 600 }}>Aucune licence pour l'instant</span>
                <span style={{ fontSize: 14, color: T.onSurfaceVariant, lineHeight: "20px" }}>Appuie sur + pour créer ta première licence.</span>
              </div>
            )}
            {loaded && franchises.length > 0 && searchedCount === 0 && (
              <p className="text-center" style={{ fontSize: 14, color: T.onSurfaceVariant, padding: "40px 16px" }}>
                Aucune licence ne correspond à « {searchQuery} ». Appuie sur + pour la créer.
              </p>
            )}

            {activeFranchises.length > 0 && (
              <div className="flex items-baseline gap-2 px-1" style={{ marginTop: 28, marginBottom: 12 }}>
                <span style={{ fontSize: desktop ? 17 : 24, fontWeight: 700, letterSpacing: "-0.2px", fontVariationSettings: ROUND }}>Tes licences</span>
                <span style={{ fontSize: 15, color: T.onSurfaceVariant }}>{activeFranchises.length}</span>
              </div>
            )}

            <div className={desktop ? "grid items-start" : undefined} style={desktop ? { gridTemplateColumns: "minmax(260px, 340px) minmax(0, 1fr)", gap: 20 } : undefined}>
            <div ref={listRef} className="min-w-0">
              <div className="flex flex-col" style={{ gap: desktop ? 6 : 12 }}>
                {activeFranchises.map((f) => (
                  <FranchiseCard key={f.id} {...cardProps(f, sortMode === "manual", desktop ? "row" : undefined)} />
                ))}
              </div>

              {pausedFranchises.length > 0 && (
                <div className="mt-6">
                  <button
                    onClick={() => setShowPaused((v) => !v)}
                    className="m3-btn flex items-center gap-2 rounded-xl px-1 w-full"
                    style={{ height: 40, color: T.onSurfaceVariant }}
                  >
                    <Pause size={16} />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>En pause</span>
                    <span style={{ fontSize: 14 }}>{pausedFranchises.length}</span>
                    <span className="flex-1" />
                    <span className="flex items-center" style={{ transform: showPaused ? "rotate(180deg)" : "none", transition: `transform 280ms ${EASE}` }}>
                      <ChevronDown size={20} />
                    </span>
                  </button>
                  <Collapse open={showPaused}>
                    <div className="flex flex-col gap-3 pt-2">
                      {pausedFranchises.map((f) => (
                        <FranchiseCard key={f.id} {...cardProps(f, false, desktop ? "row" : undefined)} />
                      ))}
                    </div>
                  </Collapse>
                </div>
              )}
            </div>
            {detail && (
              <div className="no-scrollbar min-w-0" style={{ position: "sticky", top: 72, maxHeight: "calc(100vh - 92px)", overflowY: "auto", borderRadius: 20 }}>
                <FranchiseCard key={detail.id} {...cardProps(detail, false, "detail")} />
              </div>
            )}
            </div>
          </main>
        </div>
      ) : (
        <div key="settings" style={{ animation: `viewIn 320ms ${EASE}` }}>
          <header className="sticky top-0 z-30" style={{ ...frosted(T, scrolled), paddingTop: "env(safe-area-inset-top)" }}>
            <div className="mx-auto w-full max-w-md flex items-center gap-4 px-4" style={{ height: 72, display: desktop ? "none" : undefined }}>
              <button
                onClick={closeSettings}
                aria-label="Retour"
                className="m3-btn morph shrink-0 flex items-center justify-center"
                style={{ width: 44, height: 44, borderRadius: 22, background: T.surfaceContainerHigh, color: T.onSurface }}
              >
                <ArrowLeft size={24} />
              </button>
              <span style={{ fontSize: 20, fontWeight: 600, opacity: scrolled ? 1 : 0, transition: "opacity 200ms ease" }} aria-hidden="true">Paramètres</span>
            </div>
          </header>
          <h1 className="mx-auto w-full max-w-md" style={{ margin: desktop ? "28px auto 16px" : "4px auto 20px", padding: "0 20px", fontSize: desktop ? 26 : 40, lineHeight: desktop ? "32px" : "48px", fontWeight: 700, letterSpacing: "-0.6px", fontVariationSettings: ROUND }}>Paramètres</h1>

          <main className="mx-auto w-full max-w-md px-4" style={{ paddingBottom: "calc(40px + env(safe-area-inset-bottom))" }}>
            {/* Ta progression */}
            <div className="rounded-3xl p-5 mt-1 flex flex-col gap-4" style={{ background: T.primaryContainer, color: T.onPrimaryContainer }}>
              <div className="flex items-center gap-3">
                <img src={LOGO_DATA_URI} alt="" width={40} height={40} draggable={false} style={{ borderRadius: 12, display: "block" }} />
                <div className="flex flex-col min-w-0">
                  <span style={{ fontSize: 20, fontWeight: 650 }}>Ta progression</span>
                  <span style={{ fontSize: 13, opacity: 0.85 }}>{lastBackup ? `Sauvegardée ${sinceLabel(lastBackup)}` : "Jamais sauvegardée"}</span>
                </div>
              </div>
              <div className="grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                {[
                  ["Licences", franchises.length],
                  ["Éléments", stats.totalGames],
                  ["Terminés", `${stats.pct} %`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl flex flex-col min-w-0" style={{ background: "rgba(0,0,0,0.22)", padding: "10px 12px" }}>
                    <span style={{ fontSize: 22, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{value}</span>
                    <span style={{ fontSize: 12, opacity: 0.85 }}>{label}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap" style={{ columnGap: 16, rowGap: 4, fontSize: 13 }}>
                {catStats.map((c) => {
                  const Icon = c.Icon;
                  return (
                    <span key={c.key} className="flex items-center gap-1.5">
                      <Icon size={15} />
                      {c.done}/{c.total} {c.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <SectionLabel T={T}>Apparence</SectionLabel>
            <SettingsGroup T={T}>
              <div className="flex flex-col" style={{ padding: 16, gap: 16 }}>
                <div className="flex items-center" style={{ gap: 16 }}>
                  <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, background: LIC_COLORS[6].c3, color: LIC_COLORS[6].text }}>
                    <Palette size={20} />
                  </span>
                  <span className="flex flex-col min-w-0">
                    <span style={{ fontSize: 16, lineHeight: "22px" }}>Couleur de l'app</span>
                    <span style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>{dynamic ? "Suit ton fond d'écran" : "Chaque licence garde sa propre couleur"}</span>
                  </span>
                </div>
                <div className="grid" style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))", justifyItems: "center" }}>
                  {ACCENTS.map((a) => {
                    const on = !dynamic && accentKey === a.key;
                    return (
                      <button
                        key={a.key}
                        onClick={() => selectAccent(a.key)}
                        aria-label={a.label}
                        className="press flex items-center justify-center rounded-full"
                        style={{
                          width: 34,
                          height: 34,
                          background: a.primary,
                          color: a.onPrimary,
                          boxShadow: on ? `0 0 0 3px ${T.surfaceContainer}, 0 0 0 5px ${a.primary}` : "none",
                          transition: "box-shadow 200ms ease",
                        }}
                      >
                        {on && <Check size={16} strokeWidth={2.8} />}
                      </button>
                    );
                  })}
                </div>
              </div>
              {wallpaper && (
                <SettingRow
                  T={T}
                  icon={<Sparkles size={20} />}
                  tint={{ bg: T.primaryContainer, fg: T.onPrimaryContainer }}
                  title="Couleurs du fond d'écran"
                  sub="Material You, comme les applis Google"
                  right={<Switch on={followWallpaper} T={T} />}
                  onClick={() => toggleSetting("rota-follow-wallpaper", !followWallpaper, setFollowWallpaper)}
                />
              )}
              <SettingRow
                T={T}
                icon={<LayoutList size={20} />}
                tint={{ bg: LIC_COLORS[6].c3, fg: LIC_COLORS[6].text }}
                title="Mode compact"
                sub="Lignes et cartes plus fines"
                right={<Switch on={compact} T={T} />}
                onClick={toggleCompact}
              />
              <SettingRow
                T={T}
                icon={<Play size={20} />}
                tint={{ bg: LIC_COLORS[6].c3, fg: LIC_COLORS[6].text }}
                title="Section « En cours »"
                sub="Le carrousel en haut de l'accueil"
                right={<Switch on={showCarouselPref} T={T} />}
                onClick={() => toggleSetting("rota-carousel", !showCarouselPref, setShowCarouselPref)}
              />
            </SettingsGroup>

            <SectionLabel T={T}>Comportement</SectionLabel>
            <SettingsGroup T={T}>
              {!desktop && (
                <SettingRow
                  T={T}
                  icon={<Vibrate size={20} />}
                  tint={{ bg: LIC_COLORS[4].c3, fg: LIC_COLORS[4].text }}
                  title="Vibrations"
                  sub="Au toucher, au glisser et à 100 %"
                  right={<Switch on={hapticsOn} T={T} />}
                  onClick={() => toggleSetting("rota-haptics", !hapticsOn, setHapticsOn)}
                />
              )}
              <div>
                <SettingRow
                  T={T}
                  icon={<Gamepad2 size={20} />}
                  tint={{ bg: LIC_COLORS[4].c3, fg: LIC_COLORS[4].text }}
                  title="Plateformes proposées"
                  sub={platforms.length ? platforms.join(", ") : "Aucune"}
                  right={
                    <span style={{ color: T.onSurfaceVariant, transform: openSetting === "platforms" ? "rotate(90deg)" : "none", transition: `transform 240ms ${EASE}`, display: "flex" }}>
                      <ChevronRight size={20} />
                    </span>
                  }
                  onClick={() => setOpenSetting((o) => (o === "platforms" ? null : "platforms"))}
                />
                <Collapse open={openSetting === "platforms"} ms={240}>
                  <div className="flex flex-col gap-3" style={{ padding: "0 16px 16px 72px" }}>
                    <div className="flex flex-wrap gap-2">
                      {platforms.map((pl) => (
                        <span
                          key={pl}
                          className="flex items-center gap-1 rounded-lg"
                          style={{ height: 32, padding: "0 4px 0 12px", fontSize: 13, fontWeight: 500, background: T.surfaceContainerHighest, color: T.onSurface }}
                        >
                          {pl}
                          <button
                            onClick={() => savePlatforms(platforms.filter((x) => x !== pl))}
                            aria-label={`Retirer ${pl}`}
                            className="m3-btn rounded-full flex items-center justify-center"
                            style={{ width: 24, height: 24, color: T.onSurfaceVariant }}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 rounded-full pl-4 min-w-0" style={{ height: 44, paddingRight: 4, background: T.surfaceContainerHighest }}>
                      <input
                        value={newPlatformInput}
                        onChange={(e) => setNewPlatformInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addPlatform()}
                        placeholder="Ajouter (ex. : 3DS, PS Vita)"
                        className="flex-1 min-w-0 bg-transparent outline-none"
                        style={{ color: T.onSurface, fontSize: 14 }}
                      />
                      <button
                        onClick={addPlatform}
                        aria-label="Ajouter la plateforme"
                        className="m3-btn press shrink-0 rounded-full flex items-center justify-center"
                        style={{ width: 36, height: 36, background: T.primary, color: T.onPrimary }}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    <button
                      onClick={() => savePlatforms(PLATFORM_PRESETS)}
                      className="m3-btn self-start rounded-full px-3"
                      style={{ height: 32, fontSize: 13, fontWeight: 600, color: T.primary }}
                    >
                      Rétablir la liste de départ
                    </button>
                  </div>
                </Collapse>
              </div>
            </SettingsGroup>

            <SectionLabel T={T}>Synchronisation</SectionLabel>
            <SettingsGroup T={T}>
              {syncToken ? (
                <SettingRow
                  T={T}
                  icon={<RefreshCw size={20} className={syncStatus.busy ? "sync-spin" : undefined} />}
                  tint={{ bg: LIC_COLORS[3].c3, fg: LIC_COLORS[3].text }}
                  title={syncStatus.error ? "Synchronisation en attente" : "Synchronisation active"}
                  sub={
                    syncStatus.error
                      ? SYNC_ERRORS[syncStatus.error]
                      : syncStatus.at
                      ? `À jour ${new Date(syncStatus.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · toucher pour actualiser`
                      : "Première synchronisation…"
                  }
                  onClick={runSync}
                />
              ) : (
                <div className="flex flex-col gap-3" style={{ padding: 16 }}>
                  <span style={{ fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant }}>
                    Garde les mêmes données sur ton téléphone et ton PC, avec ton compte GitHub. À faire une fois sur chaque appareil.
                  </span>
                  <button
                    onClick={() => openLink(TOKEN_URL)}
                    className="m3-btn press flex items-center justify-center gap-2 rounded-full"
                    style={{ height: 48, fontSize: 15, fontWeight: 600, background: T.primaryContainer, color: T.onPrimaryContainer }}
                  >
                    <ExternalLink size={18} />
                    1. Créer une clé sur GitHub
                  </button>
                  <div className="flex items-center gap-2 rounded-full pl-4 min-w-0" style={{ height: 52, paddingRight: 6, background: T.surfaceContainerHighest }}>
                    <KeyRound size={18} color={T.onSurfaceVariant} className="shrink-0" />
                    <input
                      type="password"
                      autoComplete="off"
                      value={syncInput}
                      onChange={(e) => setSyncInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && connectSync()}
                      placeholder="2. Colle la clé ici"
                      aria-label="Clé GitHub"
                      className="flex-1 min-w-0 bg-transparent outline-none"
                      style={{ color: T.onSurface, fontSize: 15 }}
                    />
                    <button
                      onClick={connectSync}
                      disabled={!syncInput.trim()}
                      className="m3-btn press shrink-0 rounded-full px-4"
                      style={{ height: 40, fontSize: 14, fontWeight: 600, background: T.primary, color: T.onPrimary, opacity: syncInput.trim() ? 1 : 0.4 }}
                    >
                      Activer
                    </button>
                  </div>
                </div>
              )}
              {syncToken && (
                <SettingRow
                  T={T}
                  icon={<Unplug size={20} />}
                  tint={{ bg: LIC_COLORS[3].c3, fg: LIC_COLORS[3].text }}
                  title="Déconnecter cet appareil"
                  sub="Tes données restent ici, elles ne sont juste plus synchronisées"
                  onClick={disconnectSync}
                />
              )}
            </SettingsGroup>

            <SectionLabel T={T}>Données</SectionLabel>
            <SettingsGroup T={T}>
              <SettingRow
                T={T}
                icon={<Download size={20} />}
                tint={{ bg: LIC_COLORS[5].c3, fg: LIC_COLORS[5].text }}
                title="Exporter mes données"
                sub={`Dernière sauvegarde : ${sinceLabel(lastBackup)}`}
                onClick={handleExport}
              />
              <SettingRow
                T={T}
                icon={<Upload size={20} />}
                tint={{ bg: LIC_COLORS[5].c3, fg: LIC_COLORS[5].text }}
                title="Importer une sauvegarde"
                sub="Ajoute ce qui manque, n'écrase rien"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              />
              <SettingRow
                T={T}
                icon={<BellRing size={20} />}
                tint={{ bg: LIC_COLORS[5].c3, fg: LIC_COLORS[5].text }}
                title="Rappel de sauvegarde"
                sub="Si tu n'as pas sauvegardé depuis 30 jours"
                right={<Switch on={backupReminder} T={T} />}
                onClick={() => toggleSetting("rota-backup-reminder", !backupReminder, setBackupReminder)}
              />
              <SettingRow
                T={T}
                danger
                icon={<Eraser size={20} />}
                tint={{ bg: "#5C1A1A", fg: T.danger }}
                title="Tout effacer"
                sub="Supprime toutes les licences de l'app"
                onClick={() => setConfirmDelete({ type: "all", label: "" })}
              />
            </SettingsGroup>

            <SectionLabel T={T}>Aide</SectionLabel>
            <SettingsGroup T={T}>
              <div>
                <SettingRow
                  T={T}
                  icon={<Hand size={20} />}
                  tint={{ bg: LIC_COLORS[2].c3, fg: LIC_COLORS[2].text }}
                  title="Gestes"
                  sub="Glisser, appui long, chronologie"
                  right={
                    <span style={{ color: T.onSurfaceVariant, transform: openSetting === "gestures" ? "rotate(90deg)" : "none", transition: `transform 240ms ${EASE}`, display: "flex" }}>
                      <ChevronRight size={20} />
                    </span>
                  }
                  onClick={() => setOpenSetting((o) => (o === "gestures" ? null : "gestures"))}
                />
                <Collapse open={openSetting === "gestures"} ms={240}>
                  <div className="flex flex-col gap-2" style={{ padding: "0 16px 16px 72px", fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant }}>
                    {[
                      ["Glisser à droite", "statut suivant"],
                      ["Glisser à gauche", "modifier, dupliquer, supprimer"],
                      ["Appui long", "déplacer un élément ou une licence"],
                      ["Toucher le point", "changer le statut"],
                      ["Retour Android", "ferme le panneau ouvert, puis revient à l'accueil"],
                      ...(desktop ? DESKTOP_HELP : []),
                    ].map(([a, b]) => (
                      <span key={a}>
                        <b style={{ color: T.onSurface, fontWeight: 600 }}>{a}</b> : {b}
                      </span>
                    ))}
                  </div>
                </Collapse>
              </div>
              <div className="flex items-center" style={{ minHeight: 72, gap: 16, padding: "8px 16px" }}>
                <span className="shrink-0 flex items-center justify-center rounded-full" style={{ width: 40, height: 40, background: LIC_COLORS[2].c3, color: LIC_COLORS[2].text }}>
                  <Info size={20} />
                </span>
                <span className="flex flex-col flex-1 min-w-0">
                  <span style={{ fontSize: 16, lineHeight: "22px" }}>Rota</span>
                  <span style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>Version 3.3 · {syncToken ? "données synchronisées par ton compte GitHub" : "tes données restent sur cet appareil"}</span>
                </span>
              </div>
            </SettingsGroup>
          </main>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="application/json,.json" className="hidden" onChange={handleImportFile} />
      {desktop && (
        <Sidebar
          T={T}
          rail={rail}
          onToggle={toggleRail}
          view={view}
          filter={collectionFilter}
          groups={collectionGroups}
          total={collection.length}
          stats={stats}
          missingCount={missingCount}
          onCollection={(name) => {
            setCollectionFilter(name);
            openTab("collection");
          }}
          onProgress={() => openTab("home")}
          onMissing={() => setShowMissing(true)}
          onSettings={openSettings}
          sync={syncToken ? (syncStatus.error ? "Synchronisation en attente" : syncStatus.busy ? "Synchronisation…" : "Synchronisé") : null}
        />
      )}
      {!desktop && view !== "settings" && <FloatingNav tab={tab} onTab={openTab} onAdd={view === "collection" ? openAddSheet : openNewFranchise} addLabel={view === "collection" ? "Ajouter des jeux" : "Nouvelle licence"} T={T} />}

      {/* Ajout ou modification d'un jeu de la collection */}
      <Overlay open={!!collectionSheet} onClose={() => setCollectionSheet(null)} T={T} kind="sheet">
        {collectionSheet && (
          <CollectionSheet
            key={collectionSheet.key}
            initial={collectionSheet}
            items={collection}
            consoles={[...new Set([...COLLECTION_CONSOLES, ...collection.map((g) => g.console)])].filter(Boolean)}
            T={T}
            onSave={saveCollectionSheet}
            onDelete={deleteFromCollection}
            onClose={() => setCollectionSheet(null)}
          />
        )}
      </Overlay>

      {/* Jeux des licences qui ne sont pas dans la collection */}
      <Overlay open={showMissing} onClose={() => setShowMissing(false)} T={T} kind="sheet">
        <div className="flex flex-col px-4 pt-2">
          <span className="px-2" style={{ fontSize: 26, lineHeight: "32px", fontWeight: 700, fontVariationSettings: ROUND }}>Il me manque</span>
          <span className="px-2" style={{ fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant, margin: "4px 0 8px" }}>
            {missingCount ? "Les jeux de tes licences qui ne sont pas dans ta collection. Les licences en pause n'y sont pas." : "Tu as tous les jeux de tes licences."}
          </span>
          {missing.map(({ f, games }) => (
            <div key={f.id} className="flex flex-col" style={{ gap: 2, marginTop: 12 }}>
              <span className="px-2" style={{ fontSize: 14, fontWeight: 600, color: licColor(f, T).accent, marginBottom: 6 }}>{f.name}</span>
              {games.map((g, i) => (
                <div
                  key={g.id}
                  className="flex items-center min-w-0"
                  style={{
                    minHeight: 56,
                    gap: 4,
                    padding: "6px 6px 6px 16px",
                    background: T.surfaceContainerHigh,
                    borderRadius: `${i === 0 ? "20px 20px" : "6px 6px"} ${i === games.length - 1 ? "20px 20px" : "6px 6px"}`,
                  }}
                >
                  <span className="flex-1 min-w-0" style={{ fontSize: 15, lineHeight: "20px", overflowWrap: "anywhere" }}>{g.name}</span>
                  <button onClick={() => setOwn(f.id, g.id, "yes")} className="m3-btn shrink-0 rounded-full px-3" style={{ height: 40, fontSize: 13, fontWeight: 600, color: T.primary }}>
                    Je l'ai ailleurs
                  </button>
                  <button
                    onClick={() => addMissing(f, g)}
                    aria-label={`Ajouter ${g.name} à la collection`}
                    className="m3-btn morph shrink-0 flex items-center justify-center"
                    style={{ width: 44, height: 44, borderRadius: 16, background: T.primaryContainer, color: T.onPrimaryContainer }}
                  >
                    <Plus size={22} />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Overlay>

      {/* Fantôme du glisser-déposer */}
      {ghost &&
        createPortal(
          <div
            ref={ghostRef}
            className="rota-root"
            style={{
              position: "fixed",
              left: ghost.left,
              top: ghost.top,
              width: ghost.width,
              height: ghost.height,
              zIndex: 60,
              pointerEvents: "none",
              willChange: "transform",
              fontFamily: FONT,
            }}
          >
            <div
              className="w-full h-full flex items-center gap-3 min-w-0"
              style={{
                padding: ghost.type === "game" ? "0 14px" : "0 16px",
                borderRadius: ghost.type === "game" ? 16 : 28,
                background: ghost.lc.c2,
                animation: `liftIn 180ms ${EASE} forwards`,
              }}
            >
              {ghost.type === "franchise" && <Cookie value={ghost.ratio} lc={ghost.lc} T={T} size={compact ? 40 : 48} />}
              {ghost.type === "game" && <StatusNode status={ghost.status} lc={ghost.lc} T={T} />}
              <span
                className="flex-1 min-w-0 truncate"
                style={{ fontSize: ghost.type === "game" ? 15 : 18, fontWeight: ghost.type === "game" ? 500 : 650, color: ghost.lc.text }}
              >
                {ghost.name}
              </span>
            </div>
          </div>,
          document.body
        )}

      {/* Feuille de modification (élément ou licence) */}
      <Overlay open={!!sheet} onClose={() => setSheet(null)} T={T} kind="sheet">
        {sheet && (
          <div className="flex flex-col gap-3 px-6 pt-2">
            <span style={{ fontSize: 26, lineHeight: "32px", fontWeight: 700, fontVariationSettings: ROUND, marginBottom: 4 }}>{sheet.type === "new" ? "Nouvelle licence" : sheet.type === "rename" ? "Modifier la licence" : "Modifier"}</span>
            {sheet.type === "editGame" && sheetFranchise && <span style={{ fontSize: 14, color: T.onSurfaceVariant, marginTop: -8 }}>{sheetFranchise.name}</span>}
            <Field value={editName} onChange={setEditName} placeholder={sheet.type === "new" ? "Nom (ex. : Devil May Cry)" : "Nom"} T={T} autoFocus={sheet.type === "editGame"} onEnter={commitSheet} />
            {sheet.type === "new" && suggestions.length > 0 && (
              <>
                <span style={{ fontSize: 14, fontWeight: 600, color: T.onSurfaceVariant, marginTop: 4 }}>Depuis ta collection</span>
                <div className="no-scrollbar flex overflow-x-auto" style={{ gap: 6, margin: "0 -24px", padding: "0 24px" }}>
                  {suggestions.map((x) => {
                    const on = !!series && series.key === x.key;
                    return (
                      <button
                        key={x.key}
                        onClick={() => pickSeries(x)}
                        aria-pressed={on}
                        className="m3-btn morph shrink-0 flex items-center"
                        style={{ height: 40, gap: 6, padding: "0 14px", fontSize: 14, fontWeight: 600, borderRadius: on ? 20 : 12, background: on ? T.primary : T.surfaceContainerHighest, color: on ? T.onPrimary : T.onSurface }}
                      >
                        {x.name}
                        <span style={{ opacity: 0.7, fontWeight: 500 }}>{x.games.length}</span>
                      </button>
                    );
                  })}
                </div>
                {series && (
                  <div className="flex flex-col" style={{ gap: 2 }}>
                    {series.games.map((g, i) => {
                      const on = !series.off.includes(g.id);
                      return (
                        <button
                          key={g.id}
                          role="checkbox"
                          aria-checked={on}
                          onClick={() => setSeries((x) => ({ ...x, off: on ? [...x.off, g.id] : x.off.filter((id) => id !== g.id) }))}
                          className="m3-btn flex items-center text-left min-w-0"
                          style={{ minHeight: 48, gap: 12, padding: "6px 14px", background: T.surfaceContainerHigh, borderRadius: `${i === 0 ? "20px 20px" : "6px 6px"} ${i === series.games.length - 1 ? "20px 20px" : "6px 6px"}` }}
                        >
                          <span className="shrink-0 flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 7, background: on ? T.primary : "transparent", color: T.onPrimary, border: `2px solid ${on ? T.primary : T.outline}`, boxSizing: "border-box" }}>
                            {on && <Check size={18} />}
                          </span>
                          <span className="flex-1 min-w-0" style={{ fontSize: 15, lineHeight: "20px", color: on ? T.onSurface : T.onSurfaceVariant, overflowWrap: "anywhere" }}>{g.name}</span>
                          <span className="shrink-0" style={{ fontSize: 12, color: T.onSurfaceVariant }}>{g.console}</span>
                        </button>
                      );
                    })}
                    <span className="px-1" style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant, marginTop: 6 }}>Une fois la licence créée, reste appuyé sur un jeu pour le mettre dans le bon ordre.</span>
                  </div>
                )}
              </>
            )}
            {(sheet.type === "rename" || (sheet.type === "new" && !series)) && (
              <>
                <span style={{ fontSize: 14, fontWeight: 600, color: T.onSurfaceVariant, marginTop: 8 }}>Couleur de la licence</span>
                <div className="grid gap-y-3" style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))", justifyItems: "center" }}>
                  {[...LIC_COLORS, { key: "neutre", label: "Neutre", accent: T.primary, on: T.onPrimary, card: T.surfaceContainerHighest }].map((c) => {
                    const on = editColor === c.key;
                    return (
                      <button key={c.key} onClick={() => setEditColor(c.key)} aria-label={c.label} className="press flex flex-col items-center gap-1">
                        <span
                          className="flex items-center justify-center rounded-full"
                          style={{
                            width: 40,
                            height: 40,
                            background: c.key === "neutre" ? T.surfaceContainerHighest : c.accent,
                            border: c.key === "neutre" ? `2px solid ${T.primary}` : "none",
                            boxSizing: "border-box",
                            color: c.key === "neutre" ? T.primary : c.on,
                            boxShadow: on ? `0 0 0 3px ${T.surfaceContainer}, 0 0 0 5px ${c.accent}` : "none",
                          }}
                        >
                          {on && <Check size={18} strokeWidth={2.6} />}
                        </span>
                        <span style={{ fontSize: 11, color: on ? T.onSurface : T.onSurfaceVariant }}>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {sheet.type === "editGame" && (
              <>
                <Field
                  icon={<StickyNote size={18} color={T.onSurfaceVariant} className="shrink-0" />}
                  value={editNote}
                  onChange={setEditNote}
                  placeholder="Note (ex. : faire le DLC)"
                  T={T}
                  onEnter={commitSheet}
                />
                <Field
                  icon={<Link2 size={18} color={T.onSurfaceVariant} className="shrink-0" />}
                  value={editLink}
                  onChange={setEditLink}
                  placeholder="Lien (optionnel)"
                  T={T}
                  onEnter={commitSheet}
                />
                {sheet.category === "jeux" && (
                  <>
                    <Field
                      icon={<Gamepad2 size={18} color={T.onSurfaceVariant} className="shrink-0" />}
                      value={editPlatform}
                      onChange={setEditPlatform}
                      placeholder="Plateforme (optionnel)"
                      T={T}
                      onEnter={commitSheet}
                    />
                    <PlatformChips value={editPlatform} onPick={setEditPlatform} T={T} presets={platforms} />
                    <span style={{ fontSize: 14, fontWeight: 600, color: T.onSurfaceVariant, marginTop: 4 }}>Est-ce que je l'ai ?</span>
                    <ButtonGroup fill T={T} value={editOwn} onPick={setEditOwn} options={[["auto", "Auto"], ["yes", "Je l'ai"], ["no", "À acheter"]]} />
                  </>
                )}
              </>
            )}
            <div className="flex items-center justify-end gap-2 pt-3">
              <button onClick={() => setSheet(null)} className="m3-btn rounded-full px-4" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
                Annuler
              </button>
              <button
                onClick={commitSheet}
                className="m3-btn press rounded-full px-6"
                style={{ height: 40, fontSize: 14, fontWeight: 600, background: T.primary, color: T.onPrimary }}
              >
                {sheet.type === "new" ? "Créer" : "Enregistrer"}
              </button>
            </div>
          </div>
        )}
      </Overlay>

      {/* Barre Annuler */}
      {undo && (
        <div
          key={undo.key}
          className="rota-root"
          style={{
            position: "fixed",
            left: desktop ? sideW + 16 : 16,
            right: 16,
            bottom: `calc(${desktop || view === "settings" ? 16 : NAV_H + 28}px + env(safe-area-inset-bottom))`,
            zIndex: 85,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            fontFamily: FONT,
          }}
        >
          <div
            className="flex items-center gap-2"
            style={{
              pointerEvents: "auto",
              width: "100%",
              maxWidth: 448,
              minHeight: 48,
              borderRadius: 12,
              background: T.surfaceContainerHighest,
              color: T.onSurface,
              border: `1px solid ${T.outlineVariant}`,
              padding: "4px 4px 4px 16px",
              boxShadow: "0 6px 20px rgba(0,0,0,0.5)",
              animation: `snackIn 240ms ${EASE}`,
            }}
          >
            <span className="flex-1 min-w-0 truncate" style={{ fontSize: 14, lineHeight: "20px" }}>
              {undo.label}
            </span>
            {undo.restore && (
              <button onClick={doUndo} className="m3-btn shrink-0 rounded-full" style={{ height: 40, padding: "0 12px", fontSize: 14, fontWeight: 700, color: T.primary }}>
                Annuler
              </button>
            )}
          </div>
        </div>
      )}

      {/* Affichage et tri */}
      <Overlay open={showOptions} onClose={() => setShowOptions(false)} T={T} kind="sheet">
        <div className="flex flex-col px-6 pt-2">
          <span style={{ fontSize: 26, lineHeight: "32px", fontWeight: 700, fontVariationSettings: ROUND, marginBottom: 16 }}>Affichage</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: T.onSurfaceVariant, marginBottom: 8 }}>Trier les licences</span>
          <div style={{ marginBottom: 12 }}>
            <ButtonGroup fill T={T} value={sortMode} onPick={setSortMode} options={["manual", "alpha", "completion"].map((k) => [k, SORT_LABELS[k]])} />
          </div>
          {[
            { label: "Masquer les terminés", sub: "Cache les éléments déjà finis", on: hideCompleted, onClick: () => setHideCompleted((h) => !h) },
            { label: "Mode compact", sub: "Lignes et cartes plus fines", on: compact, onClick: toggleCompact },
          ].map((r) => (
            <button key={r.label} onClick={r.onClick} className="m3-btn flex items-center gap-4 text-left rounded-2xl" style={{ minHeight: 64, padding: "0 4px", color: T.onSurface }}>
              <span className="flex flex-col flex-1 min-w-0">
                <span style={{ fontSize: 16 }}>{r.label}</span>
                <span style={{ fontSize: 13, color: T.onSurfaceVariant }}>{r.sub}</span>
              </span>
              <Switch on={r.on} T={T} />
            </button>
          ))}
          <button
            onClick={() => {
              setShowOptions(false);
              setTimeout(pickRandom, 180);
            }}
            className="m3-btn press flex items-center justify-center gap-2 rounded-full"
            style={{ height: 48, marginTop: 12, background: T.primaryContainer, color: T.onPrimaryContainer, fontSize: 15, fontWeight: 600 }}
          >
            <Dices size={20} />
            Tirer au sort quoi faire
          </button>
        </div>
      </Overlay>

      {/* Confirmation de suppression */}
      <Overlay open={!!confirmDelete} onClose={() => setConfirmDelete(null)} T={T}>
        {confirmDelete && (
          <div className="p-6 flex flex-col gap-4">
            <span style={{ fontSize: 22, lineHeight: "28px", fontWeight: 500 }}>
              {confirmDelete.type === "all" ? "Tout effacer ?" : `Supprimer ${confirmDelete.type === "franchise" ? "la licence" : "l'élément"} ?`}
            </span>
            <span style={{ fontSize: 14, color: T.onSurfaceVariant, lineHeight: "20px" }}>
              {confirmDelete.type === "all"
                ? `Toutes tes licences et leur contenu seront supprimés${syncToken ? ", sur tous tes appareils synchronisés" : ""}. Exporte une sauvegarde avant si tu veux pouvoir les récupérer.`
                : `« ${confirmDelete.label} » sera supprimé${confirmDelete.type === "franchise" ? "e avec tout son contenu" : ""}. Cette action est irréversible.`}
            </span>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button onClick={() => setConfirmDelete(null)} className="m3-btn rounded-full px-4" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
                Annuler
              </button>
              <button onClick={confirmDeleteNow} className="m3-btn rounded-full px-4" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.danger }}>
                Supprimer
              </button>
            </div>
          </div>
        )}
      </Overlay>

      {/* Tirage au sort */}
      <Overlay open={!!randomPick} onClose={() => setRandomPick(null)} T={T}>
        {randomPick && (
          <div className="p-6 flex flex-col items-center text-center gap-1" style={{ position: "relative" }}>
            <button
              onClick={() => setRandomPick(null)}
              aria-label="Fermer"
              className="m3-btn rounded-full flex items-center justify-center"
              style={{ position: "absolute", top: 8, right: 8, width: 40, height: 40, color: T.onSurfaceVariant }}
            >
              <X size={20} />
            </button>
            <DiceIcon key={rollId} size={40} color={T.primary} style={{ animation: "diceRoll 450ms cubic-bezier(0.34,1.56,0.64,1)" }} />
            {randomPick.empty ? (
              <>
                <span style={{ fontSize: 18, fontWeight: 600, marginTop: 12 }}>Rien à piocher</span>
                <span style={{ fontSize: 14, color: T.onSurfaceVariant, marginBottom: 12 }}>Aucun élément « à faire » dans tes licences actives.</span>
                <button onClick={() => setRandomPick(null)} className="m3-btn rounded-full px-4" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
                  Fermer
                </button>
              </>
            ) : (
              <>
                <span style={{ fontSize: 13, color: T.onSurfaceVariant, marginTop: 12 }}>{randomPick.franchiseName}</span>
                <span style={{ fontSize: 18, fontWeight: 650, marginBottom: 16, lineHeight: "24px" }}>{randomPick.gameName}</span>
                <div className="flex items-center justify-center gap-2">
                  <button onClick={pickRandom} className="m3-btn rounded-full px-4" style={{ height: 40, fontSize: 14, fontWeight: 600, color: T.primary }}>
                    Relancer
                  </button>
                  <button
                    onClick={() => goToItem(randomPick.franchiseId, randomPick.gameId)}
                    className="m3-btn press rounded-full px-6"
                    style={{ height: 40, fontSize: 14, fontWeight: 600, background: T.primaryContainer, color: T.onPrimaryContainer }}
                  >
                    Y aller
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Overlay>
    </div>
    </Desktop.Provider>
  );
}
