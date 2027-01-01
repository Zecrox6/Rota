import { useState, useEffect, useLayoutEffect, useRef, useMemo, useDeferredValue, useContext, createContext, memo, startTransition, Children } from "react";
import { createPortal, flushSync } from "react-dom";
import {
  Plus,
  X,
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
  Pause,
  Play,
  Check,
  Sparkles,
  SlidersHorizontal,
  StickyNote,
  AlertCircle,
  Palette,
  Vibrate,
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
  DragHandle,
  ProgressPie,
  Trophy,
  Shelf,
  PhotoWall,
  Eye,
} from "./icons.jsx";
import { cleanJournal, keyOf, mergeJournal, withEdit, withEntries, withPlace, yearOf } from "./journal.js";
import { cleanLists, mergeMyLists, withItem, withItems, withList, withListName, withOrder, withoutItem } from "./lists.js";
import { ACCENTS, START_ACCENT, accentOf, isAccent } from "./accents.js";
import { systemColors } from "./dynamic.js";
import { fullName, searchForms, linkAll, suggestSeries, indexCollection, ownedCopies, notOwned } from "./links.js";
import { TOKEN_URL, createMerger, syncOnce } from "./sync.js";
import { PALETTE, categoryMembers, choicesFor, cleanSupports, consoleGroup, findSupport, getSupports, inMenu, menuFamilies, mergeSupports, placesOf, putSupports, savedSupports, supportLook as consoleColor, supportRank, useSupports, withApart, withColor, withFamilyMoved, withMenu, withMoved, withStartColors, withSupport, withTogether, withTwoBlues, withoutSupport } from "./supports.js";
import { flip } from "./flip.js";
import { useReorder } from "./reorder.js";
import { editGame, mapOf, setStatuses, settle, statusOfName } from "./mirror.js";
import { CaseStage, shutCase } from "./case3d.jsx";
import { FinishFly, TrophyToast, SHELF_LOOKS, drawWall, shelfLook } from "./extras.jsx";
import { addCovers, boxCover, coverBroken, coverFailed, coverFromFile, findConsoles, findCover, isSharp, loadArt, loadArtLater, loadCovers, searchCovers, setSearching, useArt, useCover, useCoverProgress, useTint } from "./covers.js";

const LOGO_DATA_URI = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAODUlEQVR4nO2ce5BUVX7HP+fce7unZ3oewAALmIWxkLciuKtxCLMEpMA82MiWu6VrMPnTVG1FU4pahdYukaIAExJN8pe1uiSutS5JdDFhVx1kR17qhIe8FBhnVVhwZJhXTz/vPSd/3L7NAN3DDHT3Bb3fqp6puXP63nN/3/P7/c7vd37nCEATwDdIvzvwdUdAgM8ICPAZAQE+IyDAZwQE+IyAAJ8REOAzAgJ8RkCAzwgI8BkBAT4jIMBnBAT4jIAAnxEQ4DMCAnxGQIDPCAjwGabfHRguhBAX/Pagtb7g9/UCwTW+KC+EQEqJEAKlFEqpwdsjkVKi0WitrnlCrkkCPKEDOI5zwf8sy2LEiBHU1NQQDocBSCQS9PX1EevvJhHPXNBeCgMEWeKuuVe99ggwDOMCoY8ZM4bGxkbmzZvHnDlzaGhooL6+nqqqKgzDAEBpm1hfnMOtZ9i7+wT7Dxzg0Me7+Kj9Pbr7vszdS0oDpZxLnuknrhkCBgreNE2WLl3KihUrWLRoESNHjsz/JQ0I6O+Gvb+x6T4tME0D0wSl4GzPaQ6d2M721p/z/qGtOeFLYaD0tUGE7wR45sZxHKSUrFixgocffpjZs2fn2jiOg9YaIUTuk/02qbjmnf9I0HNWEYq4TlhrjUBgmmEqQiE0cOKz/+P13z5P83v/jtYqqw3+myVfCZBS5gS2YMEC1q1bx+233w64NltrnXPAF0MrEBI+fCfNkZ0ZItWCi62Le2/XaVeEo4RMwaG2Xbz4qyc5eLwFACFkro0f8I0Az+SYpsmaNWtYuXIl4I72gU54MGgFb72YoO+cxjBhsAmP0gqtFVUVNSht85/N/8CmLatwlO2rSfKFAE/448eP55VXXqGpqSk34j3HOhRkkpo3f5okFdcIgyG9iVIuwbXRKK1H32H9Sz/kXM9p3xx02SNhT/jTp09nx44dNDU1kclkkFIOS/gARkhghd2Rf6mRyg8pDYSQnOvtYc7UP2bDw7/lhrFTUcpByuE9vxgoKwGe8KdNm8a2bdtoaGjAtm0syxrWfbTWKEcjhGL0NwXppEIM801Mw6In1sO4+sms/dFbTBgzxSVBlJeEspkgKSVKKcaNG8fu3buZOHEijuMMedR7UbAQ4oLv6Ay89TOb7rNpDMudLUlh5HXc+eA4NlWRan5/9gSPbWyiq/cLhBBlc8xlIcBzqlJKtm/fTmNjI7ZtY5qXT0Xl8w1aa7q6uojFYkgpyMQraNsVxYlHkBKSqQypTBIpBGIIquE4GWqitez9aBur/mWJm8ZQCl2GsVmWZJw3z1+/fj2NjY1kMpkhmZ2BGvL555+zdetWmpubOXjwIGfOnCEejwMQra5kdP03GF01k9mTF3HbjKWMHz2JdMYhme7HkIO/ppE1R9+esZAf/umP2bRlFVIa6DI45ZJrgGf358+fT0tLC7ZtYxiDmwgvgSaE4NixY2zYsIFXX32V3t7eIT0zWlnH/Dn38hcLH6Fh/HT6+vtz9xsMWisqwhU8+o/zOdq+pywzo5IT4Jme1tZWZs+efVm7r5TKxQDr1q3jmWeeIRaLAW6KwgvcLs5yusIV2Xu4QouEo9x391N8b9GjZOw0tmMjBzFJSjlUVlRxpH0PK/+p6YJArlQo6SzINE2UUjzwwAPDEn4sFuOee+7hiSeeIBaLYZomQghs28ZxnJxfGPhxnbSTm+cb0iSRivHT1x5nzQvfw3HSWKaFGkSgUhr0J2PcclMjTXO/j9bqsubralFSDRBCYJomBw8eZMqUKbnUQj54gkwkEixdupQdO3ZgWRa2bV9xTt91/iaOk2HW5CZWP/QGUpg42dlUPiitiIQitJ06wCPP3oFSTknXFEqmAYZhoLVmyZIlTJ069QLTcjG8ESyl5L777ssJP5PJXNXLa61xnAymYXHoRAvrf/aXhEJhBhtzUkgSqTg3fXMOt05dmB00pYsNSh6IPfjgg3lt9kAopTAMg7Vr17Jly5ac8IsFO0vCng9f55dvbaC6Koqj7ILtNRopBAtvX1G0PhRCSUyQG8hoRo0aRVtbG7W1tbl08sXwgqu2tjZmzZqFbds5G1/sPgkklhXm+cf3Ma6+gXQmlTdO0GhMadEb7+Rv1sykL96Ve6dioyQa4JmaefPmUVtbm8tw5oNHzOrVq0mlUiV7Ue85qXSczW+vJxwq7JAFgoydor5uHNMa/tC9NtxcxxBRkrt6wp4/f/6g5sczPSdPnmTz5s0IIS5ZAy4mlHYHwrt7f8Gpjk8JW5GCfXO1AGbcOA9wSSkFSkKAV7kwd+7ci1aw8rd77bXXSCQSOcddKrhaIEmkYrQe2UpF2Cq4DiAQ2A40TLg1+93SxANFJ8ArH7Esi4aGhty1Qm0B3nzzzSEnz666f7gB24Fjzdk0duG+2Y5i7KhJGNLMmqvi97Fks6ARI0ZQX18P5CfAS7DZts3hw4dzU9FSwxWk5tPTh4knE4NMMQWOsqmpHEW0ss69UoIxUhINAKipqaGysvKy7Ts7O+no6ADKVdXmPqO77wyxeBeGNPM+VwjQ2iEcrqKyosa7WvTelEwDwuFwLu1QSAMA+vv7SSaTperGpcjKOpVOkEz3ZzUgH/HubMyQJpZVkb1SfJSMgKGOZsMwhrQAX2xcLjj0IEo2/3FRsjdPpVK5KWV+FXdfKxqNEolEStWNS5GVZjgUoSJclc2c5hOxGzc4yiZtp7JXio+iE+AJu6+vj/5sHn4w1NXVMXbsWODy+friwH1GXfUYopEROCp/kKi1G3yl0nHiSW8d4jqJhAG6urro7OwECmuAl56eNWvWkGuBrhbueoBg4rhZVEUqUQVzQhpDWvT2d9If73avlEAFSqIBUkoymQzt7e25a4XaAixevLiMZeQa0Myessid6RQY1VprTEPSca4d28lkUxHXiQZ4I3nfvn2DOjuv3bJly6isrBw0Z1QMCCHcfH84yrdm/gnJVKZgGYpGYxrwyakDbl+vp1yQJ/CWlpZBUxFSSmzbrZD7wfd/MOzKuOFCCjfV8Udz7uWGMZNIZRKFo3QEjoIjn+wECmvKVfepFDf1ItqdO3fS09OTN8fj/WmargCe/vEqKsIVKJU/bX218LKs4VAl9y5+nFQ6U3BUazSmGeZs9xmOtu/O9vc6yQXB+TRDZ2cnzc3N2ZUpZ8D/vUgTer6EL36XZsLoG/n7NT9BKQfTKP46rJvPcbj/7qeZNH4qyXSiYIpZKYdIOMSHx7fR13/OLVEpkY8qeV3QCy+8wPLly3Oj2hP+yY9sjuzMEOtyywylmWbhtJUsaGxh+67/wTQsbKc4q2Leve64eRn33vUYff2xQRfbBQKlNc3vbyrK8wdDyRflDcNg//79zJgxA+UoDNOgbZ9N6/+mMCyBYbmdcBwFykCYaZ7+tz/jcNsODMNCqWIvylsF5/7wFVqUB3LZzrVr17rOWEKsS3NgW5pQhcAMAdrVCiklwnQwjQirH3qDO2/5Lo6TyeVjhuMXvLIUb1G+8dZ7+MlDWzCMMLayL1MUprAsg/9qfhbHsUterFuWwiwhBO+/9wFzb5vDwZYkR3Y4hKsE+dZClFaYhollWmx+ewOv/HoNyVQsey9XGO6I1Od7LtwfnmBzhVkVUe5f+hTLh1mYdfR37/HYRm81r7Qp8rKVJt55ZyO7du1kz68SfHZYEYoICr2bp/LVVVW0nzrCf2/byLv7fkl/omdIz4xG6pg/d2BpYoyBBBXCV7I0Ec6TsPG59SxvfIyWN7qJ1oYKEuDBUTYVoSpClsGpjk/Ye/Q37D+2jU9PH6a77wtSabc4NxyqZET1WCaOn8XsKQu5bfoSJoxuIDXE4lxwS1dG1tayacsaNr2xqmw7Zspanm5Ygpeee5uR6e/QF+/BMC5fIa21QmlN2IpQETJRGuLJOP2JbpJpd2RXhKqIVtYRCVciBSTTwytPt50MtdFa9h5tZtW/Li1reXrZNmi4uxE19aPG8Owj7zK6ZjLxVN+Qay+11m5VAwIpDQxp5hZTlFI4ynZnLFzpBo3jPLqxie7ejq/eBg0PnlrfMGYqa//2bUbWTCCe6B2SJlyMnCMGhmLf88F2MkQjtZzt/pwnn7+LUx3Hyr5jsqxLUd5GuJMdH/Pkc4s509lGdbT2igIukTUv7ufKhF8breX3X358Xviy/NtVfdmm6mnCyNrxPP5XL3Pb9AX0xGIlL4QFb5uqpDZaxQdHmln/0gN09Z7xbZuqbxu1vRc2DJMH/3wNyxf+HVKY9Cd7EUIWPf178Ubtzc0b2LTlqdzOyK/VRu3cwwccE3DzTd/hr7+7lpk33knG1rng60pNDFx6VIFlCg617eTF15/k0Il38XzH1/KogoFdcLewuqbhrjtWsGzBj5j8B3MRQDKdxrZTaNwDOLytSCIb/brQ2fR2dscMlx7WcfyzVl7f/s9se//lnKn72h/WMRADzYAhTb49824WfOt+br5pAaNqv4GU4DhgOw6Osi+YpwsEQkoMaWIaBobhHlfT2XOaD49v550PXqb1yK8HHFcjB92qVE5cMwR4uNgZ1lWPYdqkO5h+4zwaJtzC2JGTqK4aRdiqRErTzaQqm1Smn97+TjrOfUr7qQMcbd/F0fY99AQHNl0JzldIXCww07SIRkYQqagmZLpHlmXsFPFkH7FEF7YdHFlWVOTm+4jcTGbw9u4MKji0r2Q474DPu2D3p+eIrydchwR8tRCcnOszAgJ8RkCAzwgI8BkBAT4jIMBnBAT4jIAAnxEQ4DMCAnxGQIDPCAjwGQEBPiMgwGcEBPiMgACfERDgMwICfEZAgM/4f3tdB9769XdWAAAAAElFTkSuQmCC";

// Sur Mac, Rota prend la police et les gris du système ; ailleurs, le style Pixel
const MAC = typeof navigator !== "undefined" && /Macintosh/.test(navigator.userAgent) && !navigator.maxTouchPoints;
const FONT = MAC
  ? "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', sans-serif"
  : "'Google Sans Flex Variable', 'Google Sans Flex', 'Google Sans', 'Roboto', system-ui, -apple-system, sans-serif";

// Grand écran avec souris : barre latérale au lieu de la barre flottante
const DESKTOP_QUERY = "(min-width: 880px) and (hover: hover) and (pointer: fine)";
const Desktop = createContext(false);
const ShelfLook = createContext("plain"); // bois, métal, verre
const Rail = createContext(false); // à part : replier la barre ne redessine pas toute la page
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
const FOLD_MS = 200;
const CMD = MAC ? "⌘" : "Ctrl ";
const DESKTOP_HELP = [
  [`${CMD}F`, "Rechercher"],
  [`${CMD}N`, "Ajouter un jeu ou une licence"],
  [`${CMD}1`, "Collection"],
  [`${CMD}2`, "Progression"],
  [`${CMD}3`, "Journal"],
  [`${CMD}J`, "Je joue à quoi ?"],
  [`${CMD},`, "Paramètres"],
  [`${CMD}B`, "Replier la barre latérale"],
  [`${CMD}Z`, "Annuler la dernière action"],
  [`${CMD}S`, "Exporter une sauvegarde"],
  ["← →", "Passer d'une licence à l'autre"],
  ["Échap", "Fermer ce qui est ouvert"],
  ["Clic droit", "Actions sur un jeu ou une licence"],
  ["Glisser", "Ranger jeux, listes, licences et consoles"],
  ["→", "Trois autres jeux dans « Je joue à quoi ? »"],
  [`${CMD}${MAC ? "↩" : "Entrée"}`, "Valider une liste de jeux collée"],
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

// Formes : une seule règle par appareil.
// Pixel : ce qu'on touche est une pilule, ce qui contient est une carte.
// Mac : un arrondi pour les commandes, un pour les cartes, un pour les fenêtres.
const SHAPE = { card: 14, row: 14, window: 28, mac: 8, macCard: 10, macWindow: 16 };
// Une seule taille par famille et par appareil. Tout bouton, champ ou étiquette passe par ici
const BUTTON = (desktop) => ({ height: desktop ? 30 : 40, borderRadius: desktop ? SHAPE.mac : 20, fontSize: desktop ? 13 : 14, fontWeight: desktop ? 500 : 600 });
const ICON_BUTTON = (desktop) => ({ width: desktop ? 30 : 40, height: desktop ? 30 : 40, borderRadius: desktop ? SHAPE.mac : 20 });
// Bouton qui prend toute la largeur ou partage une ligne en bas d'un volet
const WIDE = (desktop) => (desktop ? BUTTON(true) : { height: 48, borderRadius: 24, fontSize: 15, fontWeight: 600 });
const FIELD = (desktop) => ({ height: desktop ? 34 : 56, borderRadius: desktop ? SHAPE.mac : 28 });
// Bouton posé dans un champ : même marge tout autour
const IN_FIELD = (desktop) => ({ height: desktop ? 26 : 40, borderRadius: desktop ? 6 : 20 });
const TAG_W = 68;
const PLATINUM = "#BFD9F2"; // licence finie à 100 %
const INK = "#17171A"; // le texte posé sur du blanc
const groupShape = (desktop, first, last) => {
  const [out, inner] = desktop ? [SHAPE.macCard, 2] : [SHAPE.card, 4];
  return `${first ? out : inner}px ${first ? out : inner}px ${last ? out : inner}px ${last ? out : inner}px`;
};
const ORDER = ["todo", "playing", "done"]; // le tour que fait la coche
const STATUSES = ["todo", "playing", "paused", "done", "dropped"];
const STATUS_LABEL = { todo: "À faire", playing: "En cours", paused: "En pause", done: "Terminé", dropped: "Abandonné" };

const CATEGORIES = [
  { key: "jeux", label: "Jeux", Icon: Gamepad2 },
  { key: "lecture", label: "Lecture", Icon: BookOpen },
  { key: "visionnage", label: "Visionnage", Icon: Clapperboard },
];
const ADD_PLACEHOLDER = { jeux: "Ajouter un jeu", lecture: "Ajouter une lecture", visionnage: "Ajouter un visionnage" };
const SORT_LABELS = { manual: "Mon ordre", alpha: "De A à Z", completion: "Avancement" };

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

// Image : partagée depuis le téléphone, enregistrée sur ordinateur
async function exportImage(name, blob) {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const { Filesystem, Directory } = await import("@capacitor/filesystem");
      const { Share } = await import("@capacitor/share");
      const data = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result).split(",")[1]);
        r.onerror = reject;
        r.readAsDataURL(blob);
      });
      const res = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache });
      await Share.share({ files: [res.uri], dialogTitle: "Partager l'image" });
      return;
    }
  } catch (e) {
    return; // partage fermé
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
  return flat.find((g) => g.status === "todo") || flat.find((g) => g.status === "paused") || null;
}

function followUpOf(games, currentId) {
  const flat = flatten(games);
  const idx = flat.findIndex((g) => g.id === currentId);
  for (let i = idx + 1; i < flat.length; i++) if (flat[i].status === "todo" || flat[i].status === "playing") return flat[i];
  return null;
}

// --- Collection : les jeux possédés, indépendants des licences suivies ---
const FORMATS = ["Physique", "Démat"];
const NAV_H = 64;

// Pour reconnaître un même jeu entre deux appareils : « PS4/PS5 » d'un côté peut être « PS5 » de l'autre.
// Ne dépend pas des catégories choisies, sinon les assembler changerait l'identité des jeux
function consoleKin(c) {
  if (/^PS[45]/i.test(c)) return "PS4/PS5";
  if (/^3?DS\b/i.test(c)) return "DS/3DS";
  if (/^(nintendo )?switch/i.test(c)) return "Switch";
  if (/^xbox/i.test(c)) return "Xbox";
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
    .map(({ buy, buyFrom, ...g }) => ({
      ...g, // garde les champs ajoutés par une version plus récente sur un autre appareil
      id: g.id ? String(g.id) : uid(),
      name: String(g.name).trim(),
      console: g.console ? String(g.console) : "",
      format: buy && buyFrom === "Physique" ? "Physique" : FORMATS.includes(g.format) ? g.format : "Physique",
      note: g.note ? String(g.note) : undefined,
      cover: g.cover ? String(g.cover) : undefined,
      status: STATUSES.includes(g.status) ? g.status : undefined,
      want: FORMATS.includes(g.want) ? g.want : buy === true ? "Physique" : undefined, // format à acheter ; avant la 3.10, « buy » voulait dire en physique
    }));
}

// « À acheter » se filtre comme une console
const BUY = "À acheter";
const BUY_BG = "#FFB1C8";
const BUY_FG = "#5E1133";
const lower = (format) => format.toLowerCase();
// Un filtre porte la couleur de sa console, ou le rose des jeux à acheter
const filterColor = (name) => (name === BUY ? { bg: BUY_BG, fg: BUY_FG } : consoleColor(name));
// Filtre : une seule console à la fois et, à part, « À acheter ». « À acheter » + PS4 : les jeux à acheter sur PS4
const consolesOf = (filter) => filter.filter((x) => x !== BUY);
const inFilter = (g, filter) => (!filter.includes(BUY) || !!g.want) && (!consolesOf(filter).length || filter.includes(consoleGroup(g.console)));
// Un nouvel appui enlève le choix, une autre console le remplace
const flipIn = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : x === BUY ? [BUY, ...list] : [...list.filter((y) => y === BUY), x]);
const formatOf = (g) => g.want || g.format;

// Ce qu'une ligne affiche : « missing », « owned » (sans support connu) ou les supports
function ownLabel(link) {
  return link.state === "missing" ? "missing" : link.consoles.join(" · ") || "owned";
}

function collectionKey(g) {
  return `${searchForms(g.name).digits}|${consoleKin(g.console)}`;
}

const merger = createMerger(collectionKey);
// L'autre appareil peut avoir une version plus ancienne : ses données passent par le même nettoyage
// Avant la 4.4, une licence entière pouvait être en pause : ce sont maintenant ses jeux en cours qui le sont
const wake = (list) => (Array.isArray(list) ? list : []).map(({ paused, ...f }) => (paused ? { ...f, games: (f.games || []).map((g) => (g.status === "playing" ? { ...g, status: "paused" } : g)) } : f));
const tidy = (d) => ({ ...d, licences: wake(d.licences), collection: cleanCollection(d.collection) });
const isVague = (c) => String(c || "").includes("/");
function mergeSync(base, local, remote) {
  const merged = merger(tidy(base), local, tidy(remote));
  // Première synchro : un jeu rangé d'un seul côté reste rangé
  const known = new Set((base.collection || []).map((g) => g.id));
  const exact = new Map([...local.collection, ...tidy(remote).collection].filter((g) => g.console && !isVague(g.console)).map((g) => [collectionKey(g), g.console]));
  const collection = merged.collection.map((g) => (!known.has(g.id) && isVague(g.console) && exact.has(collectionKey(g)) ? { ...g, console: exact.get(collectionKey(g)) } : g));
  return { ...merged, collection, supports: mergeSupports(base.supports, local.supports, remote.supports), journal: mergeJournal(base.journal, local.journal, remote.journal), lists: mergeMyLists(base.lists, local.lists, remote.lists) };
}
const SYNC_ERRORS = {
  offline: "Pas de connexion : ça partira au retour du réseau",
  auth: "Clé refusée ou expirée : déconnecte puis remets une clé",
  server: "GitHub ne répond pas : nouvel essai automatique",
  missing: "GitHub ne répond pas : nouvel essai automatique",
};

// « none » : enlevée exprès. « ? » : cherchée sans succès, on réessaie à la prochaine ouverture
const noCover = (c) => !c || c === "none" || c === "?";

// Ajoute les jeux absents et renvoie le nombre d'ajouts
// « byHand » : ajouté à la main, donc un jeu à acheter qu'on ajoute est un jeu acheté
function mergeCollection(current, incoming, byHand) {
  const known = new Map(); // nom -> [{ places, ref }] ; ref : le jeu déjà là, ou celui qu'on vient d'ajouter
  const note = (g) => known.set(searchForms(g.name).digits, [...(known.get(searchForms(g.name).digits) || []), { places: placesOf(g.console), ref: g }]);
  const twin = (g) => {
    const places = placesOf(g.console);
    // Sur PS4 et sur PS5, ce sont deux exemplaires ; « PS4/PS5 » correspond aux deux
    const hit = (known.get(searchForms(g.name).digits) || []).find((x) => (!places.length && !x.places.length) || x.places.some((p) => places.includes(p)));
    return hit && hit.ref;
  };
  current.forEach(note);
  const added = [];
  const covers = new Map(); // jaquettes du fichier pour des jeux déjà là qui n'en ont pas
  const toBuy = new Map();
  const owned = new Map();
  for (const g of incoming) {
    const k = twin(g);
    if (k) {
      if (!noCover(g.cover)) covers.set(k, g.cover);
      if (g.want) toBuy.set(k, g.want);
      else owned.set(k, g.format);
      continue;
    }
    note(g);
    added.push({ ...g, id: uid(), at: Number(g.at) || Date.now() });
  }
  let fixed = 0;
  let marked = 0;
  let bought = 0;
  const kept = current.map((g) => {
    const k = g;
    let next = g;
    const cover = (noCover(g.cover) || coverFailed(g.cover)) && covers.get(k);
    if (cover && cover !== g.cover) {
      fixed++;
      next = { ...next, cover };
    }
    if (g.want && owned.get(k) === g.want && (byHand || !notOwned(g))) {
      bought++;
      next = { ...next, format: g.want, want: undefined };
    } else if (!g.want && toBuy.has(k) && toBuy.get(k) !== g.format) {
      marked++;
      next = { ...next, want: toBuy.get(k) };
    }
    return next;
  });
  return { list: [...kept, ...added], added: added.length, fixed, marked, bought };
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

// Section pliable, gardée d'une fois sur l'autre sur cet appareil
function useFold(name) {
  const key = `rota-fold-${name}`;
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(key) !== "0";
    } catch (e) {
      return true;
    }
  });
  const toggle = () => {
    try {
      localStorage.setItem(key, open ? "0" : "1");
    } catch (e) {}
    setOpen(!open);
  };
  return [open, toggle];
}
const Chevron = ({ open, size = 18 }) => <ChevronRight size={size} className="shrink-0" style={{ transform: open ? "rotate(90deg)" : "none", transition: `transform ${FOLD_MS}ms ${EASE}` }} />;

// page : la fiche d'un jeu. Tout l'écran sur téléphone, grande fenêtre sur Mac
function Overlay({ open, onClose, T, kind = "dialog", page: isPage, children }) {
  const desktop = useContext(Desktop);
  const [mounted, shown] = useMountTransition(open, 240);
  const last = useRef(children);
  if (open) last.current = children;
  const wasPage = useRef(false);
  if (open) wasPage.current = !!isPage;
  if (!mounted) return null;
  const page = wasPage.current; // garde sa forme le temps de se fermer
  const sheet = kind === "sheet" && !desktop;
  return createPortal(
    <div
      data-overlay
      className={`rota-root ${desktop ? "desk" : ""}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        pointerEvents: open ? undefined : "none", // en train de se fermer : un deuxième appui ne compte pas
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
          maxWidth: page ? (desktop ? 880 : "none") : sheet || (kind === "sheet" && desktop) ? 480 : 340,
          background: sheet ? T.surfaceContainer : T.surfaceContainerHigh,
          borderRadius: page && !desktop ? 0 : sheet ? `${SHAPE.window}px ${SHAPE.window}px 0 0` : desktop ? SHAPE.macWindow : SHAPE.window,
          boxShadow: desktop ? "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.09)" : "none",
          height: page && !desktop ? "100%" : undefined,
          maxHeight: page && !desktop ? "none" : sheet ? "88vh" : "calc(100vh - 48px)",
          overflowY: "auto",
          paddingTop: kind === "sheet" && desktop && !page ? 12 : 0,
          paddingBottom: page ? 0 : sheet ? "calc(16px + env(safe-area-inset-bottom))" : kind === "sheet" ? 20 : 0,
          transform: shown ? "none" : sheet ? "translate3d(0,100%,0)" : desktop ? "scale(0.97)" : "scale(0.92)",
          opacity: sheet || shown ? 1 : 0,
          transition: desktop ? `transform 160ms ${EASE}, opacity 140ms ${EASE}` : `transform ${sheet ? 260 : 200}ms ${sheet || !shown ? EASE : SPRING}, opacity 200ms ${EASE}`,
        }}
      >
        {sheet && !page && <div style={{ width: 32, height: 4, borderRadius: 2, background: T.outlineVariant, margin: "16px auto 4px" }} />}
        {last.current}
      </div>
    </div>,
    document.body
  );
}

function Field({ icon, value, onChange, placeholder, T, autoFocus, onEnter }) {
  const desktop = useContext(Desktop);
  const ref = useRef(null);
  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => {
      try {
        ref.current && ref.current.focus({ preventScroll: true });
      } catch (e) {}
    }, desktop ? 40 : 320);
    return () => clearTimeout(t);
  }, [autoFocus]);
  return (
    <label
      className={`field flex items-center min-w-0 ${desktop ? "gap-2 px-2.5" : "gap-3 px-5"}`}
      style={{ ...FIELD(desktop), background: T.surfaceContainerHighest }}
    >
      {icon}
      <input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter && onEnter()}
        placeholder={placeholder}
        className="flex-1 min-w-0 bg-transparent outline-none"
        style={{ color: T.onSurface, fontSize: desktop ? 13 : 16 }}
      />
    </label>
  );
}

// Bouton des fenêtres : grand et rond au doigt, compact et carré à la souris
function Btn({ kind = "plain", onClick, disabled, autoFocus, icon, children, T, style }) {
  const desktop = useContext(Desktop);
  const look = {
    primary: { background: T.primary, color: T.onPrimary },
    tonal: { background: "rgba(255,255,255,0.12)", color: T.onSurface },
    plain: { background: T.surfaceContainerHighest, color: T.onSurface },
    danger: { background: T.surfaceContainerHighest, color: T.danger },
  }[kind];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      autoFocus={autoFocus}
      className="m3-btn press shrink-0 flex items-center justify-center"
      style={{
        ...BUTTON(desktop),
        padding: desktop ? "0 14px" : "0 16px",
        gap: 6,
        opacity: disabled ? 0.4 : 1,
        ...look,
        ...style,
      }}
    >
      {icon}
      {children}
    </button>
  );
}

function SheetTitle({ children, style }) {
  const desktop = useContext(Desktop);
  return (
    <span style={{ fontSize: desktop ? 16 : 26, lineHeight: desktop ? "22px" : "32px", fontWeight: 700, fontVariationSettings: ROUND, marginBottom: 4, ...style }}>{children}</span>
  );
}

function FieldLabel({ children, T, style }) {
  const desktop = useContext(Desktop);
  return <span style={{ fontSize: desktop ? 12 : 14, fontWeight: 600, color: T.onSurfaceVariant, marginTop: 4, marginBottom: desktop ? -4 : 0, ...style }}>{children}</span>;
}

// Menu du clic droit
function ContextMenu({ menu, onClose, T }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    if (!menu) return setPos(null);
    const r = ref.current.getBoundingClientRect();
    setPos({ left: Math.max(8, Math.min(menu.x, window.innerWidth - r.width - 8)), top: Math.max(8, Math.min(menu.y, window.innerHeight - r.height - 8)) });
    ref.current.focus({ preventScroll: true });
    const close = (e) => {
      if (e.type === "pointerdown" && ref.current && ref.current.contains(e.target)) return;
      onClose();
    };
    window.addEventListener("pointerdown", close, true);
    window.addEventListener("wheel", close, { passive: true });
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("pointerdown", close, true);
      window.removeEventListener("wheel", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [menu]);
  if (!menu) return null;
  const move = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    e.stopPropagation();
    const all = [...ref.current.querySelectorAll("button")];
    const i = all.indexOf(document.activeElement);
    all[e.key === "ArrowDown" ? (i + 1) % all.length : (i <= 0 ? all.length : i) - 1].focus();
  };
  return createPortal(
    <div
      ref={ref}
      role="menu"
      tabIndex={-1}
      onKeyDown={move}
      onContextMenu={(e) => e.preventDefault()}
      className="rota-root desk outline-none"
      style={{
        position: "fixed",
        zIndex: 95,
        left: pos ? pos.left : menu.x,
        top: pos ? pos.top : menu.y,
        visibility: pos ? "visible" : "hidden",
        minWidth: 200,
        padding: 5,
        borderRadius: 10,
        fontFamily: FONT,
        fontSize: 13,
        color: T.onSurface,
        background: glass(T.surfaceContainerHigh, 0.86),
        backdropFilter: "blur(30px) saturate(1.6)",
        WebkitBackdropFilter: "blur(30px) saturate(1.6)",
        boxShadow: "0 10px 34px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)",
        "--menu-bg": T.primary,
        "--menu-fg": T.onPrimary,
      }}
    >
      {menu.items.map((it, i) =>
        it === "-" ? (
          <div key={i} style={{ height: 1, margin: "5px 9px", background: glass(T.outline, 0.4) }} />
        ) : (
          <button
            key={i}
            role="menuitem"
            onClick={() => {
              onClose();
              it.go();
            }}
            className="menu-item w-full flex items-center text-left"
            style={{ height: 26, gap: 8, padding: "0 9px", borderRadius: 6, color: it.danger ? T.danger : undefined }}
          >
            <span className="shrink-0 flex justify-center" style={{ width: 16 }}>{it.on ? <Check size={16} /> : null}</span>
            <span className="flex-1 truncate">{it.label}</span>
          </button>
        )
      )}
    </div>,
    document.body
  );
}

// Étiquette de l'app (support, couleur) : même taille partout, seul un nom long l'élargit. column : jamais plus large
function Tag({ children, look, T, column, style, ...rest }) {
  return (
    <span className="shrink-0 inline-flex items-center justify-center" style={{ boxSizing: "border-box", gap: 5, height: 24, borderRadius: 12, padding: "0 8px", fontSize: 11.5, fontWeight: 600, width: column ? TAG_W : undefined, minWidth: TAG_W, maxWidth: "100%", background: "rgba(255,255,255,0.08)", color: T.onSurface, ...style }} {...rest}>
      {look && <ConsoleDot color={look.bg} size={6} />}
      <span className="truncate">{children}</span>
    </span>
  );
}

const moveKey = (keys, key, to) => {
  const out = keys.filter((k) => k !== key);
  out.splice(to, 0, key);
  return out;
};

function ConsoleDot({ color, size = 8 }) {
  return <span aria-hidden="true" className="shrink-0" style={{ width: size, height: size, borderRadius: size / 2, background: color }} />;
}

// Choix dans un volet : des cases toutes de la même taille, en grille. value : une clé, ou un tableau si plusieurs sont possibles.
// options : [clé, nom, couleurs]. inline : sur une ligne, à côté d'un nom
// cols : nombre de colonnes fixe, quand tous les noms doivent tenir en entier
function Choices({ options, value, onPick, T, rest, inline, label, cols }) {
  const desktop = useContext(Desktop);
  const many = Array.isArray(value);
  return (
    <div
      role="group"
      aria-label={label}
      className={inline ? "flex shrink-0" : "grid"}
      style={{ gap: 6, gridTemplateColumns: inline ? undefined : cols ? `repeat(${cols}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${desktop ? 80 : 84}px, 1fr))` }}
    >
      {options.map(([key, name, look]) => {
        const on = many ? value.includes(key) : value === key;
        return (
          <button
            key={key}
            onClick={() => onPick(key, on)}
            aria-pressed={on}
            title={desktop && name.length > 11 ? name : undefined}
            className="m3-btn morph min-w-0 flex items-center justify-center"
            style={{
              ...BUTTON(desktop),
              width: inline ? (desktop ? 66 : 74) : undefined,
              gridColumn: !inline && !cols && name.length > 11 ? "span 2" : undefined,
              gap: 6,
              padding: "0 6px",
              background: on ? T.onSurface : rest || (desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh),
              color: on ? INK : T.onSurface,
            }}
          >
            {look && <ConsoleDot color={look.bg} size={7} />}
            <span className="truncate">{name}</span>
          </button>
        );
      })}
    </div>
  );
}

function PlatformChips({ value, onPick, presets, ...rest }) {
  const supports = useSupports();
  return <Choices {...rest} value={value} options={(presets || supports.map((x) => x.name)).map((p) => [p, p, consoleColor(p)])} onPick={(p, on) => onPick(on && !Array.isArray(value) ? "" : p)} />;
}

const BURST = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const d = 34 + (i % 3) * 12;
  return { dx: Math.round(Math.cos(a) * d), dy: Math.round(Math.sin(a) * d), s: i % 3 === 0 ? 12 : 7, delay: (i % 4) * 30 };
});

function Switch({ on, T }) {
  const desktop = useContext(Desktop);
  if (desktop) {
    return (
      <span aria-hidden="true" style={{ position: "relative", flexShrink: 0, width: 36, height: 21, borderRadius: 11, background: on ? T.primary : T.surfaceContainerHighest, boxShadow: on ? "none" : `inset 0 0 0 1px ${glass(T.outline, 0.45)}`, transition: `background-color 180ms ${EASE}` }}>
        <span style={{ position: "absolute", top: 2, left: on ? 17 : 2, width: 17, height: 17, borderRadius: 9, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.4)", transition: `left 180ms ${EASE}` }} />
      </span>
    );
  }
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
          transition: `all 220ms ${SPRING}`,
        }}
      >
        {on && <Check size={16} />}
      </span>
    </span>
  );
}

// --- Briques de la page Paramètres (style Android 16) ---
function SettingsGroup({ children, T }) {
  const desktop = useContext(Desktop);
  const items = Children.toArray(children).filter(Boolean);
  if (desktop) {
    return (
      <div className="flex flex-col overflow-hidden" style={{ gap: 1, borderRadius: SHAPE.macCard, background: glass(T.outlineVariant, 0.55), border: `1px solid ${glass(T.outlineVariant, 0.55)}` }}>
        {items.map((child, i) => (
          <div key={i} style={{ background: T.surfaceContainer }}>{child}</div>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col" style={{ gap: 2 }}>
      {items.map((child, i) => {
        const first = i === 0;
        const last = i === items.length - 1;
        return (
          <div
            key={i}
            className="overflow-hidden"
            style={{
              background: T.surfaceContainer,
              borderRadius: groupShape(false, first, last),
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

function SettingRow({ icon, title, sub, right, onClick, danger, T }) {
  const desktop = useContext(Desktop);
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`${onClick ? "m3-btn" : ""} w-full flex items-center text-left`}
      style={{ minHeight: desktop ? 50 : 72, gap: desktop ? 12 : 16, padding: desktop ? "7px 20px" : "8px 16px", color: danger ? T.danger : T.onSurface }}
    >
      <span className="setting-icon shrink-0 flex items-center justify-center" style={{ width: desktop ? 28 : 40, height: desktop ? 28 : 40, borderRadius: desktop ? SHAPE.mac : 20, background: "rgba(255,255,255,0.08)", color: T.primary }}>
        {icon}
      </span>
      <span className="flex flex-col flex-1 min-w-0">
        <span style={{ fontSize: desktop ? 13 : 16, lineHeight: desktop ? "18px" : "22px", fontWeight: desktop ? 500 : 400 }}>{title}</span>
        {sub && <span className={desktop ? "truncate" : undefined} title={desktop && typeof sub === "string" ? sub : undefined} style={{ fontSize: desktop ? 12 : 13, lineHeight: desktop ? "16px" : "18px", color: T.onSurfaceVariant }}>{sub}</span>}
      </span>
      {right}
    </Tag>
  );
}

// Section de Paramètres ; sur grand écran, la recherche masque celles qui ne correspondent pas
function SettingsSection({ title, words = "", query, children, T, place }) {
  const q = searchForms(query || "").plain;
  if (q && !q.split(" ").every((w) => searchForms(`${title} ${words}`).plain.includes(w))) return null;
  return (
    <section className="min-w-0" style={place}>
      <SectionLabel T={T}>{title}</SectionLabel>
      <SettingsGroup T={T}>{children}</SettingsGroup>
    </section>
  );
}

function SectionLabel({ children, T }) {
  const desktop = useContext(Desktop);
  return <div style={{ fontSize: desktop ? 17 : 19, lineHeight: "24px", fontWeight: 700, letterSpacing: "-0.3px", color: T.onSurface, margin: desktop ? "26px 0 10px" : "28px 4px 10px" }}>{children}</div>;
}

// La jaquette à montrer pour un jeu : celle de sa boîte pour la DS et la 3DS
const picOf = (g) => boxCover(g.cover, g.console, g.name);

// --- Onglet Collection ---
// Jaquette au format 3:4. Les boîtes d'un autre format restent entières, sur leur propre image floutée.
// dim : jeu terminé, sa jaquette s'assombrit (le mode observation enlève ce voile)
const Cover = memo(function Cover({ cover, src, T, radius = 12, icon = 28, tint, Icon = Gamepad2, dim, ratio }) {
  const known = useCover(cover);
  const url = src || known;
  const [fit, setFit] = useState("cover");
  return (
    <div className="cover relative overflow-hidden w-full" style={{ aspectRatio: ratio || "3 / 4", borderRadius: radius, background: tint ? `linear-gradient(160deg, ${tint.c3}, ${tint.c1})` : T.surfaceContainerHigh }}>
      {url ? (
        <>
          {fit === "contain" && <img src={url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(14px) brightness(0.5)", transform: "scale(1.2)" }} />}
          <img
            src={url}
            alt=""
            draggable={false}
            onError={() => !src && coverBroken(cover)}
            onLoad={(e) => {
              const shape = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight;
              setFit(ratio ? (shape < 0.95 ? "contain" : "cover") : shape > 0.9 || shape < 0.62 ? "contain" : "cover");
            }}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit }}
          />
        </>
      ) : (
        <span className="flex items-center justify-center" style={{ position: "absolute", inset: 0, color: tint ? tint.accent : T.outlineVariant, opacity: tint ? 0.75 : 1 }}>
          <Icon size={icon} />
        </span>
      )}
      <span aria-hidden="true" className={dim ? "veil veil-on" : "veil"} />
    </div>
  );
});

// Coche d'un jeu : grise à faire, orange en cours, verte terminé. Chaque appui passe à la suivante.
// En pause (bleue, à part) se choisit dans la fiche du jeu ; un appui la remet en cours
const PLAYING = "#FFB35C";
const ON_PLAYING = "#452700";
const PAUSED = "#8AB4F8";
const ON_PAUSED = "#062E6F";
const DROPPED = "#F28B82";
const ON_DROPPED = "#5C1410";
const statusLook = (T) => ({ todo: ["#6A6870", "#FFFFFF"], playing: [PLAYING, ON_PLAYING], paused: [PAUSED, ON_PAUSED], done: [T.success, T.onSuccess], dropped: [DROPPED, ON_DROPPED] });
const statusIcon = (status) => (status === "paused" ? Pause : status === "dropped" ? X : Check);
const nextOf = (status) => (status === "paused" || status === "dropped" ? "playing" : ORDER[(ORDER.indexOf(status) + 1) % ORDER.length]);
// La même coche en petit, pour les filtres
function StatusMark({ status, T, size = 18, color, solid }) {
  const [bg, fg] = statusLook(T)[status];
  const Icon = statusIcon(status);
  const ink = status === "todo" ? T.onSurfaceVariant : bg;
  return (
    <span className="shrink-0 flex items-center justify-center" style={{ width: size, height: size, borderRadius: size, boxSizing: "border-box", border: status === "todo" && !color ? "1.5px solid rgba(255,255,255,0.3)" : "none", background: color || status === "todo" ? "transparent" : solid ? (status === "done" ? "rgba(255,255,255,0.94)" : bg) : glass(bg, 0.2), color: color || (solid ? (status === "done" ? "#17171A" : fg) : ink) }}>
      {status === "todo" && !color ? null : <Icon size={Math.round(size * (color ? 1.05 : 0.74))} />}
    </span>
  );
}
function DoneCheck({ g, status, onToggle, T, inset = 0 }) {
  const desktop = useContext(Desktop);
  const done = status === "done";
  const [bg, fg] = statusLook(T)[status];
  const Icon = statusIcon(status);
  const label = STATUS_LABEL[status];
  const next = nextOf(status);
  const size = 24;
  const hit = desktop ? 36 : 44;
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle(g);
      }}
      role="checkbox"
      aria-checked={status !== "todo" && !done ? "mixed" : done}
      aria-label={`${g.name} : ${label.toLowerCase()}`}
      title={desktop ? `${label} · un clic : ${lower(STATUS_LABEL[next])}` : undefined}
      data-todo={status === "todo" ? "" : undefined}
      className="done-check shrink-0 flex items-end justify-end"
      style={{ "--next": next === "done" ? T.success : next === "playing" ? PLAYING : "#8E8B94", width: hit, height: hit, padding: inset, boxSizing: "border-box", pointerEvents: "auto", alignItems: inset ? undefined : "center", justifyContent: inset ? undefined : "center" }}
    >
      <span
        className="shrink-0 flex items-center justify-center"
        style={{
          width: size,
          height: size,
          borderRadius: size,
          boxSizing: "border-box",
          background: status === "todo" ? (inset ? "rgba(0,0,0,0.22)" : "transparent") : status === "done" ? (inset ? "rgba(255,255,255,0.94)" : "rgba(255,255,255,0.14)") : bg,
          color: status === "todo" ? "transparent" : status === "done" ? (inset ? "#17171A" : "#fff") : fg,
          border: status === "todo" ? `1.5px solid rgba(255,255,255,${inset ? 0.72 : 0.28})` : "none",
          boxShadow: "none",
          transition: `background-color 200ms ease, color 200ms ease, transform 220ms ${SPRING}`,
        }}
      >
        <Icon size={status === "paused" ? 16 : 17} />
      </span>
    </button>
  );
}

// Physique ou démat, reconnaissable d'un coup d'œil : disque sur fond sombre, nuage sur fond bleu
function FormatBadge({ format, T, onCover }) {
  const digital = format === "Démat";
  const Icon = digital ? CloudDownload : Disc3;
  return (
    <span
      role="img"
      aria-label={digital ? "Démat" : "Physique"}
      title={digital ? "Démat" : "Physique"}
      className="shrink-0 flex items-center justify-center"
      style={{ width: 24, height: 24, borderRadius: 12, background: digital ? "#A8C7FA" : onCover ? "rgba(0,0,0,0.72)" : T.surfaceContainerHighest, color: digital ? "#062E6F" : "#fff", boxShadow: onCover ? "0 1px 5px rgba(0,0,0,0.45)" : "none" }}
    >
      <Icon size={16} />
    </span>
  );
}

// Sous une affiche : la console et son point de couleur, puis ce qu'il faut savoir
function Caption({ T, console: name, children, title }) {
  if (!children) return null;
  const look = name && consoleColor(name);
  return (
    <span className="flex items-center min-w-0" title={title} style={{ gap: 6, fontSize: 12, lineHeight: "17px", color: T.onSurfaceVariant }}>
      {look && <ConsoleDot color={look.bg} size={6} />}
      <span className="truncate">{children}</span>
    </span>
  );
}

const CollectionTile = memo(function CollectionTile({ g, status, quiet, textH, T, query, onEdit, onMenu, onToggleDone, grab }) {
  const desktop = useContext(Desktop);
  useSupports();
  return (
    <div data-flip="scale" data-order={grab ? g.id : undefined} onPointerDown={grab ? (e) => grab(e, g.id) : undefined} className="tile relative min-w-0" style={{ contentVisibility: "auto", containIntrinsicSize: "auto var(--tile, 210px)" }}>
      <button onClick={() => onEdit(g)} onContextMenu={(e) => (desktop ? onMenu(e, g) : e.preventDefault())} className="w-full min-w-0 flex flex-col text-left" style={{ gap: 6, color: T.onSurface }}>
        <span className="relative block w-full">
          <Cover cover={picOf(g)} T={T} radius={desktop ? SHAPE.macCard : SHAPE.card} dim={status === "done"} />
        </span>
        <span className={status === "done" ? "done-name" : undefined} style={{ height: textH, minHeight: 40, boxSizing: "border-box", padding: "2px 1px 0", overflow: "hidden" }}>
          <span style={{ fontSize: 13.5, lineHeight: "18px", fontWeight: 550, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>{highlightMatch(g.name, query, { bg: T.primaryContainer, fg: T.onPrimaryContainer })}</span>
          <Caption T={T} console={quiet ? null : g.console}>{[!quiet && g.console, g.want ? "À acheter" : g.format === "Démat" && "Démat"].filter(Boolean).join(" · ")}</Caption>
        </span>
      </button>
      <span className="flex items-end justify-end" style={{ position: "absolute", left: 0, right: 0, top: 0, aspectRatio: "3 / 4", pointerEvents: "none" }}>
        <DoneCheck g={g} status={status} onToggle={onToggleDone} T={T} inset={8} />
      </span>
    </div>
  );
});

// Choix de la jaquette dans la feuille de modification
function CoverPicker({ name, cover, onPick, T }) {
  const desktop = useContext(Desktop);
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
  // Ouvert : les jaquettes trouvées arrivent d'elles-mêmes
  useEffect(() => {
    if (name.trim()) search();
  }, []);
  const actions = [
    [<Search size={16} />, "Chercher", search],
    [<ImagePlus size={16} />, "Mes images", () => fileRef.current.click()],
    !noCover(cover) ? [<ImageOff size={16} />, "Aucune", () => onPick("none")] : null,
  ].filter(Boolean);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex" style={{ gap: 6 }}>
        {actions.map(([icon, label, go]) => (
          <button key={label} onClick={go} className="m3-btn flex-1 min-w-0 flex items-center justify-center" style={{ ...BUTTON(desktop), gap: 6, padding: "0 6px", background: T.surfaceContainerHighest, color: T.onSurface }}>
            <span className="flex shrink-0" style={{ color: T.primary }}>{icon}</span>
            <span className="truncate">{label}</span>
          </button>
        ))}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={fromFile} />
      </div>
      {message && <span style={{ fontSize: 13, color: T.onSurfaceVariant }}>{message}</span>}
      {results && results.length > 0 && (
        <div className={desktop ? "flex flex-wrap" : "no-scrollbar flex gap-2 overflow-x-auto"} style={desktop ? { gap: 4 } : { margin: "0 -24px", padding: "0 24px" }}>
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

// --- La fiche d'un jeu : tout se change d'un appui, et s'enregistre en la fermant ---
// Affiche en grand, nom qui se corrige sur place, gros bouton pour la suite, puis les lignes à régler
// shown : l'image à montrer (la boîte pour la DS et la 3DS). family : les autres jeux de la licence
function GamePage({ T: base, name, setName, cover, setCover, shown, look, kicker, warn, cta, family, remove, onRemove, onDone, children }) {
  const desktop = useContext(Desktop);
  const url = useCover(shown);
  const tint = useTint(shown);
  const [picking, setPicking] = useState(false);
  const area = useRef(null);
  useLayoutEffect(() => {
    const el = area.current;
    el.style.height = "0";
    el.style.height = `${el.scrollHeight}px`;
  }, [name, desktop]);
  const shade = tint ? `color-mix(in oklab, ${tint.bg} 34%, #0C0C0E)` : base.surfaceContainer;
  const T = glassy(base);
  const round = { borderRadius: 22, background: "rgba(20,20,22,0.5)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", color: "#fff" };
  const wide = useArt(shown);
  const banner = (w, h, at, mask) => (
    <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, overflow: "hidden", maskImage: mask, WebkitMaskImage: mask }}>
      {wide ? (
        <div key={wide.url} style={{ position: "absolute", inset: 0, animation: "homeIn 220ms ease" }}>
          <div className="art-drift" style={{ position: "absolute", inset: 0, backgroundImage: `url("${wide.url}")`, backgroundSize: "cover", backgroundPosition: aim(wide, w, h, at) }} />
        </div>
      ) : (
        url && <div style={{ position: "absolute", inset: -60, backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "50% 25%", filter: "blur(38px) saturate(1.3)", opacity: 0.85 }} />
      )}
    </div>
  );
  const change = (size) => (
    <button onClick={() => setPicking(!picking)} aria-expanded={picking} aria-label="Changer la jaquette" title={desktop ? "Changer la jaquette" : undefined} className="press flex items-center justify-center" style={{ ...round, width: size, height: size }}>
      {picking ? <X size={size / 2.2} /> : <Pencil size={size / 2.2} />}
    </button>
  );
  const others = family && family.games.length > 1 && (
    <div>
      <button onClick={family.onOpen} className="press flex items-center" style={{ gap: 4, height: 30, maxWidth: "100%", fontSize: desktop ? 16 : 18, fontWeight: 700 }}>
        <span className="truncate">{family.name}</span>
        <span className="shrink-0" style={{ marginLeft: 3, fontSize: 14, fontWeight: 500, opacity: 0.65, fontVariantNumeric: "tabular-nums" }}>{family.done}/{family.total}</span>
        <ChevronRight size={18} className="shrink-0" style={{ opacity: 0.65 }} />
      </button>
      <div className="no-scrollbar flex overflow-x-auto" style={{ gap: 10, ...(desktop ? { margin: "8px -32px 0 0", paddingRight: 32 } : { margin: "8px -20px 0", padding: "0 20px" }) }}>
        {family.games.map((x) => (
          <button key={x.id} onClick={family.onOpen} aria-label={`${x.name} : ${lower(STATUS_LABEL[x.status])}`} title={desktop ? x.name : undefined} className="press relative block shrink-0" style={{ width: desktop ? 74 : 86 }}>
            <Cover cover={x.cover} T={T} radius={8} icon={20} dim={x.status === "done"} />
            {x.status !== "todo" && <span style={{ position: "absolute", right: 5, bottom: 5 }}><StatusMark status={x.status} T={T} size={18} solid /></span>}
          </button>
        ))}
      </div>
    </div>
  );
  const body = (
    <div className="flex flex-col" style={{ gap: 14 }}>
      <div>
        <div className="truncate" style={{ fontSize: 13, lineHeight: "18px", fontWeight: 600, color: "rgba(255,255,255,0.7)", paddingRight: desktop ? 40 : 0 }}>{kicker}</div>
        <textarea
          ref={area}
          rows={1}
          value={name}
          onChange={(e) => setName(e.target.value.replace(/\n/g, " "))}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (desktop) onDone();
            else e.currentTarget.blur();
          }}
          enterKeyHint="done"
          spellCheck={false}
          aria-label="Nom du jeu"
          className="name-field w-full outline-none"
          style={{ display: "block", boxSizing: "border-box", margin: "2px -8px 0", width: "calc(100% + 16px)", padding: "2px 8px", border: 0, borderRadius: 10, background: "transparent", color: "#fff", fontSize: 32, lineHeight: "37px", fontWeight: 750, letterSpacing: "-0.8px", resize: "none", overflow: "hidden" }}
        />
        {warn && <div style={{ marginTop: 4, fontSize: 13, lineHeight: "18px", color: "#FFCC80" }}>{warn}</div>}
      </div>
      {cta && (
        <button onClick={cta.go} className="m3-btn press flex items-center justify-center" style={{ height: desktop ? 42 : 52, gap: 8, borderRadius: 26, background: cta.quiet ? "rgba(255,255,255,0.16)" : "#fff", color: cta.quiet ? "#fff" : INK, fontSize: desktop ? 15 : 17, fontWeight: 650 }}>
          <cta.Icon size={22} />
          {cta.label}
        </button>
      )}
      <Collapse open={picking}>
        <CoverPicker name={look || name} cover={cover} onPick={setCover} T={T} />
      </Collapse>
      {!desktop && others}
      <RowGroup T={T}>{children}</RowGroup>
      {desktop && others}
      <button onClick={onRemove} className="m3-btn self-center" style={{ height: 40, padding: "0 16px", borderRadius: 20, fontSize: 14, fontWeight: 600, color: T.danger }}>{remove}</button>
    </div>
  );
  if (desktop)
    return (
      <div className="relative" style={{ minHeight: 480, background: `linear-gradient(${shade} 280px, color-mix(in oklab, ${shade} 55%, #0C0C0E))`, color: "#fff" }}>
        {banner(880, 340, 0.68, "linear-gradient(#000 55%, transparent)")}
        <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: 340, background: "linear-gradient(90deg, rgba(0,0,0,0.55), transparent 68%)", maskImage: "linear-gradient(#000 60%, transparent)", WebkitMaskImage: "linear-gradient(#000 60%, transparent)" }} />
        <div className="relative flex items-start" style={{ gap: 30, padding: "150px 32px 14px" }}>
          <div className="relative shrink-0" style={{ width: 200, borderRadius: 14, boxShadow: "0 18px 50px rgba(0,0,0,0.55)" }}>
            <Cover cover={shown} T={T} radius={14} />
            <div style={{ position: "absolute", right: 10, bottom: 10 }}>{change(32)}</div>
          </div>
          <div className="flex-1 min-w-0" style={{ paddingTop: 30 }}>{body}</div>
        </div>
        <button onClick={onDone} aria-label="Fermer" title="Fermer (Échap)" className="press flex items-center justify-center" style={{ ...round, position: "absolute", right: 16, top: 16, width: 32, height: 32 }}><X size={18} /></button>
      </div>
    );
  return (
    <div style={{ minHeight: "100%", background: `linear-gradient(${shade} 0, ${shade} 420px, color-mix(in oklab, ${shade} 45%, #060607) 900px)`, color: "#fff" }}>
      <div className="relative" style={{ height: "min(420px, 46vh)" }}>
        {banner(window.innerWidth, 470, 0.5, "linear-gradient(#000 52%, transparent)")}
        {!wide && wide !== undefined && (
          <div style={{ position: "absolute", left: "50%", top: "calc(56px + env(safe-area-inset-top))", width: "min(210px, 24vh)", transform: "translateX(-50%)", borderRadius: 16, boxShadow: "0 20px 50px rgba(0,0,0,0.55)" }}>
            <Cover cover={shown} T={T} radius={16} />
          </div>
        )}
        <div className="absolute flex justify-between" style={{ left: 14, right: 14, top: "calc(14px + env(safe-area-inset-top))" }}>
          <button onClick={onDone} aria-label="Fermer" className="press flex items-center justify-center" style={{ ...round, width: 44, height: 44 }}><ArrowLeft size={23} /></button>
          {change(44)}
        </div>
      </div>
      <div className="relative" style={{ marginTop: -46, padding: "0 20px calc(20px + env(safe-area-inset-bottom))" }}>{body}</div>
    </div>
  );
}
// Les couleurs de la fiche : du blanc transparent, posé sur la teinte de l'affiche
const glassy = (T) => ({ ...T, surfaceContainerHighest: "rgba(255,255,255,0.08)", surfaceContainer: "rgba(255,255,255,0.09)", surfaceContainerHigh: "rgba(255,255,255,0.09)", surfaceContainerLow: "rgba(0,0,0,0.25)", outlineVariant: "#36363C", onSurfaceVariant: "#B9B9C0", onSurface: "#FFFFFF" });
const NEXT = { todo: ["Commencer", "playing", Play], playing: ["Marquer terminé", "done", Check], paused: ["Reprendre", "playing", Play], done: ["Y rejouer", "playing", Play], dropped: ["Reprendre", "playing", Play] };
const ctaOf = (status, go) => ({ label: NEXT[status][0], Icon: NEXT[status][2], quiet: status === "done", go: () => go(NEXT[status][1]) });
function StatusRow({ T: base, value, onPick }) {
  const T = glassy(base);
  return (
    <FoldRow T={T} Icon={ProgressPie} label="Avancement" value={STATUS_LABEL[value]}>
      {(close) => <StatusPick T={T} value={value} onPick={(v) => (onPick(v), close())} />}
    </FoldRow>
  );
}

// Les cinq avancements côte à côte, avec leur coche
function StatusPick({ value, onPick, T }) {
  const desktop = useContext(Desktop);
  return (
    <div role="group" aria-label="Avancement" className="grid" style={{ gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: desktop ? 6 : 5 }}>
      {STATUSES.map((st) => {
        const on = st === value;
        const [bg, fg] = st === "todo" ? ["#DAD7DE", "#1D1B20"] : statusLook(T)[st];
        return (
          <button key={st} onClick={() => onPick(st)} aria-pressed={on} className="m3-btn morph min-w-0 flex flex-col items-center justify-center" style={{ height: desktop ? 54 : 66, gap: desktop ? 4 : 6, padding: 0, borderRadius: desktop ? 10 : on ? 24 : 16, fontSize: desktop ? 11.5 : "clamp(10px, 2.7vw, 12px)", lineHeight: "15px", fontWeight: 600, letterSpacing: "-0.1px", background: on ? bg : T.surfaceContainerHighest, color: on ? fg : T.onSurfaceVariant }}>
            <StatusMark status={st} T={T} size={desktop ? 18 : 22} color={on ? fg : undefined} />
            {STATUS_LABEL[st]}
          </button>
        );
      })}
    </div>
  );
}

// Les lignes de la fiche, dans un même bloc
function RowGroup({ T, children }) {
  const desktop = useContext(Desktop);
  const rows = Children.toArray(children).filter(Boolean);
  return (
    <div className="flex flex-col overflow-hidden" style={{ borderRadius: desktop ? SHAPE.macCard : SHAPE.card, background: T.surfaceContainerHighest }}>
      {rows.map((row, i) => (
        <div key={row.key || i} style={{ borderTop: i ? `1px solid ${glass(T.outlineVariant, desktop ? 0.7 : 0.55)}` : "none" }}>{row}</div>
      ))}
    </div>
  );
}
const ROW = (desktop) => ({ minHeight: desktop ? 42 : 56, gap: desktop ? 10 : 14, padding: desktop ? "0 8px 0 12px" : "0 10px 0 16px", fontSize: desktop ? 13 : 16 });
function Row({ T, Icon, color, label, sub, children }) {
  const desktop = useContext(Desktop);
  return (
    <div className="flex items-center" style={ROW(desktop)}>
      <Icon size={desktop ? 18 : 22} color={color || T.onSurfaceVariant} className="shrink-0" />
      <span className="flex flex-col flex-1 min-w-0">
        <span className="truncate">{label}</span>
        {sub && <span className="truncate" style={{ fontSize: desktop ? 11.5 : 13, lineHeight: desktop ? "15px" : "17px", color: T.onSurfaceVariant }}>{sub}</span>}
      </span>
      {children}
    </div>
  );
}
// Une ligne qui montre le choix en cours, et s'ouvre pour en changer
function FoldRow({ T, Icon, label, value, dot, children, start }) {
  const desktop = useContext(Desktop);
  const [open, setOpen] = useState(!!start);
  return (
    <>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${label} : ${value}`} className="m3-btn w-full flex items-center text-left" style={{ ...ROW(desktop), color: T.onSurface }}>
        <Icon size={desktop ? 18 : 22} color={T.onSurfaceVariant} className="shrink-0" />
        <span className="shrink-0">{label}</span>
        <span className="flex-1 min-w-0 flex items-center justify-end" style={{ gap: 7, fontWeight: 600 }}>
          {dot && <ConsoleDot color={dot} size={9} />}
          <span className="truncate">{value}</span>
        </span>
        <span className="shrink-0" style={{ color: T.onSurfaceVariant }}>
          <Chevron open={open} size={desktop ? 18 : 22} />
        </span>
      </button>
      <Collapse open={open}>
        <div style={{ padding: desktop ? "2px 12px 12px" : "2px 14px 16px" }}>{children(() => setOpen(false))}</div>
      </Collapse>
    </>
  );
}
// Une ligne où l'on écrit directement
function WriteRow({ T, Icon, value, onChange, placeholder, onEnter }) {
  const desktop = useContext(Desktop);
  return (
    <label className="field flex items-center" style={{ ...ROW(desktop), borderRadius: "inherit" }}>
      <Icon size={desktop ? 18 : 22} color={T.onSurfaceVariant} className="shrink-0" />
      <input value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (desktop ? onEnter() : e.currentTarget.blur())} placeholder={placeholder} aria-label={placeholder} className="flex-1 min-w-0 bg-transparent outline-none" style={{ height: desktop ? 42 : 56, color: T.onSurface, fontSize: "inherit" }} />
    </label>
  );
}
function ConsoleRow({ T, value, onPick, presets, none = "Aucune" }) {
  const look = value ? consoleColor(value) : null;
  return (
    <FoldRow T={T} Icon={Gamepad2} label="Console" value={value || none} dot={look && look.bg}>
      {(close) => (
        <PlatformChips
          value={value}
          onPick={(v) => {
            onPick(v || value);
            close();
          }}
          T={T}
          presets={presets}
          rest={T.surfaceContainer}
        />
      )}
    </FoldRow>
  );
}
// Deux ou trois choix courts, au bout d'une ligne
function Segments({ T, label, options, value, onPick }) {
  const desktop = useContext(Desktop);
  return (
    <div role="group" aria-label={label} className="shrink-0 flex" style={{ gap: 2, padding: 2, borderRadius: desktop ? SHAPE.mac + 1 : 20, background: desktop ? T.surfaceContainerLow : T.surfaceContainer }}>
      {options.map(([key, text]) => (
        <button key={key} onClick={() => onPick(key)} aria-pressed={key === value} className="m3-btn morph flex items-center justify-center" style={{ height: desktop ? 26 : 36, padding: desktop ? "0 11px" : "0 14px", borderRadius: desktop ? 7 : 18, fontSize: desktop ? 12.5 : 14, fontWeight: 600, background: key === value ? "rgba(255,255,255,0.2)" : "transparent", color: T.onSurface }}>
          {text}
        </button>
      ))}
    </div>
  );
}
// Fermer la fiche, de n'importe quelle façon, garde ce qui a changé. Quitter l'app aussi, sans la fermer
function useSaveOnLeave({ leave, dirty, commit, onClose }) {
  const kept = useRef(false); // déjà gardé en quittant l'app : ce qui a changé depuis compte aussi
  const left = useRef(false);
  const save = (keep) => {
    if (left.current) return;
    if (!keep) left.current = true;
    if (!dirty && !kept.current) return keep ? undefined : onClose();
    if (keep) kept.current = true;
    commit(keep);
  };
  const now = useRef(null);
  now.current = save;
  useEffect(() => {
    leave.current = () => now.current();
    const hide = () => document.visibilityState === "hidden" && now.current(true);
    document.addEventListener("visibilitychange", hide);
    return () => {
      leave.current = null;
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  return () => save(false);
}

const CollectionRow = memo(function CollectionRow({ g, status, n, letter, first, last, T, query, onEdit, onMenu, onToggleDone, grab }) {
  const desktop = useContext(Desktop);
  useSupports();
  return (
    <div data-order={grab ? g.id : undefined} onPointerDown={grab ? (e) => grab(e, g.id) : undefined} className="flex items-stretch min-w-0" style={{ gap: 4, marginTop: first ? 10 : 0, contentVisibility: "auto", containIntrinsicSize: `auto ${desktop ? 46 : 72}px` }}>
      {n !== undefined && (
        <span className="shrink-0 flex items-center justify-center" style={{ width: desktop ? 30 : 28, fontSize: 13, fontWeight: 600, color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>
          {n}
        </span>
      )}
      {letter !== null && (
      <span className={`shrink-0 flex items-center ${desktop ? "" : "justify-center"}`} style={{ width: 24, fontSize: 18, fontWeight: 700, fontVariationSettings: ROUND, color: T.primary }}>
        {letter}
      </span>
      )}
      <div className="flex-1 min-w-0 flex items-center" style={{ background: T.surfaceContainer, paddingRight: desktop ? 6 : 4, borderRadius: groupShape(desktop, first, last) }}>
      <button
        onClick={() => onEdit(g)}
        onContextMenu={(e) => (desktop ? onMenu(e, g) : e.preventDefault())}
        className="m3-btn flex-1 min-w-0 flex items-center text-left"
        style={{ minHeight: desktop ? 46 : 72, gap: desktop ? 12 : 10, padding: desktop ? "4px 10px 4px 8px" : "8px 2px 8px 10px", color: T.onSurface, borderRadius: "inherit" }}
      >
        <span className="shrink-0" style={{ width: desktop ? 28 : 42 }}>
          <Cover cover={picOf(g)} T={T} radius={desktop ? 5 : 10} icon={desktop ? 14 : 18} dim={status === "done"} />
        </span>
        <span className={`flex flex-col flex-1 min-w-0 ${status === "done" ? "done-name" : ""}`}>
          <span style={{ fontSize: desktop ? 13 : 16, lineHeight: desktop ? "18px" : "22px", overflowWrap: "anywhere" }}>
            {highlightMatch(g.name, query, { bg: T.primaryContainer, fg: T.onPrimaryContainer })}
          </span>
          {g.want && (
            <span className="flex items-center" style={{ gap: 4, fontSize: 12, lineHeight: "16px", color: BUY_BG }}>
              <ShoppingBag size={14} />À acheter
            </span>
          )}
          {g.note && <span style={{ fontSize: 12, lineHeight: "16px", color: T.onSurfaceVariant, overflowWrap: "anywhere" }}>{g.note}</span>}
        </span>
        {desktop ? (
          <span className="shrink-0 flex items-center" style={{ width: 96, gap: 8, fontSize: 12, color: T.onSurfaceVariant }}>
            {(g.want || g.format) && <FormatBadge format={g.want || g.format} T={T} />}
            {g.want || g.format}
          </span>
        ) : (
          (g.want || g.format) && <FormatBadge format={g.want || g.format} T={T} />
        )}
        {/* Largeur fixe, même sans console : les logos restent en colonne d'une ligne à l'autre */}
        {g.console ? <Tag T={T} look={consoleColor(g.console)} column title={g.console}>{g.console}</Tag> : <span className="shrink-0" style={{ width: TAG_W }} />}
      </button>
      {onToggleDone && <DoneCheck g={g} status={status} onToggle={onToggleDone} T={T} />}
      </div>
    </div>
  );
});

const groupRank = supportRank;
const letterOf = (forms) => (/^[a-z]/.test(forms.plain) ? forms.plain[0].toUpperCase() : "#");

// Téléphone : les trois statuts (compteur et filtre à la fois), et le tirage au sort
function StatusTiles({ T, counts, value, onPick, onRandom }) {
  const look = { ...statusLook(T), todo: ["#DAD7DE", "#1D1B20"] };
  const base = { height: 56, gap: 1, fontSize: 12, lineHeight: "16px", fontWeight: 600 };
  return (
    <div className="mx-auto w-full max-w-5xl grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6, padding: "0 16px 14px" }}>
      {counts.map(([st, n]) => {
        const on = st === value;
        const [bg, fg] = look[st];
        return (
          <button key={st} onClick={() => onPick(st)} aria-pressed={on} aria-label={`${STATUS_LABEL[st]} : ${n}`} className="m3-btn morph flex flex-col items-center justify-center" style={{ ...base, borderRadius: 28, background: on ? bg : T.surfaceContainer, color: on ? fg : T.onSurfaceVariant }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 18, lineHeight: "22px", fontWeight: 700, color: on ? fg : T.onSurface, fontVariantNumeric: "tabular-nums" }}>
              <StatusMark status={st} T={T} size={16} color={on ? fg : undefined} />
              {n}
            </span>
            {STATUS_LABEL[st]}
          </button>
        );
      })}
      <button onClick={onRandom} aria-label="Je joue à quoi ?" className="m3-btn morph flex flex-col items-center justify-center" style={{ ...base, borderRadius: 28, background: T.surfaceContainer, color: T.primary }}>
        <Dices size={22} />
        Hasard
      </button>
    </div>
  );
}

// « Je joue à quoi ? » : pioche parmi les jeux possédés et pas terminés
const PICKS = 3;
function PlayPicker({ items, statuses, startGroup, T, onPlay, onClose }) {
  const desktop = useContext(Desktop);
  useSupports();
  const pool = useMemo(() => items.filter((g) => !["done", "dropped"].includes(statuses.get(g.id))), [items, statuses]);
  const groups = useMemo(() => {
    const count = new Map();
    pool.forEach((g) => count.set(consoleGroup(g.console), (count.get(consoleGroup(g.console)) || 0) + 1));
    return [...count].sort((a, b) => groupRank(a[0]) - groupRank(b[0]) || a[0].localeCompare(b[0]));
  }, [pool]);
  const [group, setGroup] = useState(() => (groups.some(([n]) => n === startGroup) ? startGroup : null));
  const seen = useRef(new Set());
  // Trois jeux au hasard, sans revoir les mêmes tant qu'il en reste
  const draw = (grp, before = NONE) => {
    const all = pool.filter((g) => !grp || consoleGroup(g.console) === grp);
    const take = (from, n) => {
      const list = [...from];
      const out = [];
      while (out.length < n && list.length) out.push(...list.splice(Math.floor(Math.random() * list.length), 1));
      return out;
    };
    const out = take(all.filter((g) => !seen.current.has(g.id)), PICKS);
    if (out.length < PICKS) {
      all.forEach((g) => seen.current.delete(g.id));
      const rest = all.filter((g) => !out.includes(g));
      const fresh = rest.filter((g) => !before.includes(g.id));
      out.push(...take(fresh, PICKS - out.length));
      if (out.length < PICKS) out.push(...take(rest.filter((g) => !out.includes(g)), PICKS - out.length));
    }
    out.forEach((g) => seen.current.add(g.id));
    return out.map((g) => g.id);
  };
  const [turn, setTurn] = useState(() => ({ ids: draw(group), n: 0 }));
  const games = turn.ids.map((id) => pool.find((g) => g.id === id)).filter(Boolean);
  const [choice, setChoice] = useState(null);
  const game = games.length === 1 ? games[0] : games.find((g) => g.id === choice);
  const size = group ? (groups.find(([n]) => n === group) || [0, 0])[1] : pool.length;
  const redraw = (grp) => {
    setChoice(null);
    setTurn((t) => ({ ids: draw(grp, t.ids), n: t.n + 1 }));
  };
  const again = () => {
    if (size <= PICKS) return;
    buzz("light");
    redraw(group);
  };
  const pickGroup = (v) => {
    setGroup(v);
    redraw(v);
  };
  const keys = useRef(null);
  keys.current = { again, choose: (i) => games[i] && setChoice(games[i].id) };
  useEffect(() => {
    loadCovers(games.map(picOf));
  }, [turn]);
  useEffect(() => {
    if (!desktop) return;
    const f = (e) => {
      if (e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowRight") e.preventDefault(), keys.current.again();
      else if (/^[1-3]$/.test(e.key)) keys.current.choose(Number(e.key) - 1);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [desktop]);
  if (!games.length) {
    return (
      <div className="flex flex-col items-center text-center" style={{ gap: 10, padding: desktop ? "16px 24px 4px" : "24px 24px 8px" }}>
        <Sparkles size={desktop ? 32 : 40} color={T.success} />
        <span style={{ fontSize: desktop ? 15 : 20, fontWeight: 700 }}>Tu as tout terminé</span>
        <span style={{ fontSize: desktop ? 13 : 14, color: T.onSurfaceVariant }}>Il ne reste aucun jeu à finir dans ta collection.</span>
        <Btn T={T} kind="tonal" onClick={onClose} style={{ marginTop: 8 }}>Fermer</Btn>
      </div>
    );
  }
  const playing = game && statuses.get(game.id) === "playing";
  const go = () => game && (playing ? onClose() : onPlay(game));
  const big = desktop ? undefined : { ...WIDE(false), flex: "1 1 0", padding: 0 };
  const others = <Btn T={T} kind={desktop ? "plain" : "tonal"} onClick={again} disabled={size <= PICKS} icon={desktop ? undefined : <Dices size={22} />} style={big}>{desktop ? <>Trois autres <span style={{ opacity: 0.6 }}>→</span></> : "Trois autres"}</Btn>;
  const play = <Btn T={T} kind="primary" onClick={go} disabled={!game} icon={desktop ? undefined : <Play size={22} />} style={big}>{playing ? "Je continue" : "J'y joue"}</Btn>;
  return (
    <div className="flex flex-col" style={{ gap: desktop ? 14 : 16, padding: "8px 24px 0" }}>
      <SheetTitle>Je joue à quoi ?</SheetTitle>
      {groups.length > 1 && (
        <div className="no-scrollbar overflow-x-auto" style={{ margin: "0 -24px", padding: "0 24px" }}>
          <ButtonGroup T={T} value={group} onPick={pickGroup} options={[[null, "Tous", desktop ? undefined : pool.length], ...groups.map(([name, n]) => [name, name, desktop ? undefined : n, filterColor(name)])]} />
        </div>
      )}
      <div key={turn.n} role="radiogroup" aria-label="Trois propositions" className="grid" style={{ gridTemplateColumns: `repeat(${PICKS}, minmax(0, 1fr))`, gap: desktop ? 14 : 10 }}>
        {games.map((g, i) => {
          const on = game === g;
          const st = statuses.get(g.id) || "todo";
          return (
            <button key={g.id} data-pick role="radio" aria-checked={on} aria-label={[g.name, g.console, st !== "todo" && lower(STATUS_LABEL[st])].filter(Boolean).join(", ")} onClick={() => (on ? go() : (buzz("light"), setChoice(g.id)))} className="flex flex-col text-left min-w-0" style={{ gap: 8, animation: `pickIn ${desktop ? 260 : 420}ms ${desktop ? EASE : SPRING} ${i * 60}ms backwards`, opacity: game && !on ? 0.5 : 1, transition: "opacity 180ms ease" }}>
              <span className="relative block w-full" style={{ borderRadius: desktop ? SHAPE.macCard : SHAPE.card, boxShadow: on ? `0 0 0 3px ${T.primary}` : "none", transition: "box-shadow 160ms ease" }}>
                <Cover cover={picOf(g)} T={T} radius={desktop ? SHAPE.macCard : SHAPE.card} icon={36} />
                {g.console && <Tag T={T} look={consoleColor(g.console)} onCover style={{ position: "absolute", left: 6, bottom: 6, minWidth: 0, maxWidth: "calc(100% - 12px)" }}>{g.console}</Tag>}
                {st !== "todo" && (
                  <span style={{ position: "absolute", right: 6, top: 6 }}>
                    <StatusMark status={st} T={T} size={22} />
                  </span>
                )}
              </span>
              <span style={{ fontSize: 13, lineHeight: "17px", minHeight: 34, fontWeight: 600, padding: "0 2px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>{g.name}</span>
            </button>
          );
        })}
      </div>
      <span aria-live="polite" className="truncate" style={{ height: 18, fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>
        {game ? [game.format, playing ? "déjà en cours" : statuses.get(game.id) === "paused" ? "en pause" : null, game.note].filter(Boolean).join(" · ") : "Choisis celui qui te tente."}
      </span>
      {desktop ? (
        <div className="flex items-center" style={{ gap: 8 }}>
          <Btn T={T} onClick={onClose}>Fermer</Btn>
          <span className="flex-1" />
          {others}
          {play}
        </div>
      ) : (
        <div className="flex" style={{ gap: 8 }}>
          {others}
          {play}
        </div>
      )}
    </div>
  );
}

// Colonnes de jaquettes sur ordinateur, comptées menu ouvert : replier le menu agrandit les jaquettes sans les changer de place
const columnsFor = (min, gap) => Math.max(2, Math.floor((window.innerWidth - SIDEBAR_W - 48 + gap) / (min + gap)));
function useColumns(min = 158, gap = 16) {
  const [n, setN] = useState(() => columnsFor(min, gap));
  useEffect(() => {
    const read = () => setN(columnsFor(min, gap));
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [min, gap]);
  return n;
}

// Longue page : ce qui est à l'écran s'affiche tout de suite, le reste arrive juste après par petits paquets.
// upTo(y) : combien d'éléments pour remplir la page jusqu'à y. key : la liste repart de zéro quand elle change.
function useGradual(total, key, upTo, step, startY = 0) {
  const [saved, setSaved] = useState(() => ({ key, n: upTo(startY + window.innerHeight) }));
  let now = saved;
  if (saved.key !== key) {
    now = { key, n: upTo(window.scrollY + window.innerHeight) };
    setSaved(now);
  }
  const started = useRef(null);
  useEffect(() => {
    if (now.n >= total) return;
    const wait = started.current === key ? 0 : 60; // le temps que la page apparaisse
    started.current = key;
    const t = setTimeout(() => startTransition(() => setSaved((was) => (was.key === key ? { key, n: was.n + step } : was))), wait);
    return () => clearTimeout(t);
  }, [now.n, key, total, step]);
  return now.n;
}
// Hors de l'écran, une case n'est pas dessinée : on lui donne sa vraie hauteur (jaquette et titre), pour retomber au bon endroit
function useTileHeight(ref, ...deps) {
  useLayoutEffect(() => {
    const tile = ref.current && ref.current.querySelector(".tile");
    if (tile) ref.current.style.setProperty("--tile", `${Math.round((tile.offsetWidth * 4) / 3) + 40}px`);
  }, deps);
}
// Jaquettes en grille : la hauteur d'une rangée dépend de la largeur
const tilesUpTo = (desktop, columns) => (y) => {
  const page = window.innerWidth - (desktop ? 280 : 32);
  const n = desktop ? columns : Math.max(1, Math.floor((page + 10) / (Math.min(page * 0.3, 150) + 10)));
  return n * (Math.ceil(y / ((page / n - 16) * 1.33 + 48)) + 1);
};

// --- Progression : des licences en jaquettes, et une page par licence ---
// Une case par jeu, dans l'ordre : vert terminé, orange en cours, gris à faire
function SegBar({ games, T, height = 4 }) {
  const color = { done: T.success, playing: PLAYING, paused: PAUSED, dropped: DROPPED, todo: "rgba(255,255,255,0.22)" };
  const n = (st) => games.filter((g) => g.status === st).length;
  const parts = games.length > 24 ? [["done", n("done")], ["playing", n("playing")], ["paused", n("paused")], ["dropped", n("dropped")], ["todo", n("todo")]].filter(([, k]) => k) : games.map((g) => [g.status, 1]);
  return (
    <span aria-hidden="true" className="flex w-full" style={{ gap: 3, height }}>
      {parts.map(([st, k], i) => (
        <span key={i} style={{ flex: `${k} 1 0`, minWidth: 0, borderRadius: height / 2, background: color[st], transition: "background-color 300ms ease" }} />
      ))}
    </span>
  );
}

const catIcon = (category) => (CATEGORIES.find((c) => c.key === normalizeCategory(category)) || CATEGORIES[0]).Icon;

function Burst({ lc, T }) {
  return (
    <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, pointerEvents: "none", zIndex: 2 }}>
      {BURST.map((b, i) => (
        <span
          key={i}
          className="burst"
          style={{ position: "absolute", left: -b.s / 2, top: -b.s / 2, width: b.s, height: b.s, borderRadius: b.s, background: i % 3 === 0 ? T.success : i % 3 === 1 ? lc.accent : T.primary, "--dx": `${b.dx}px`, "--dy": `${b.dy}px`, animationDelay: `${b.delay}ms` }}
        />
      ))}
    </span>
  );
}

// --- Une licence sur son étagère : ses jeux dans l'ordre, sur la tranche, et celui où tu en es de face ---
// Ce qui tient dans `room` : le jeu en cours toujours, puis le plus de voisins possible. La place qui reste montre d'autres jaquettes
function shelfPlan(n, at, room, face, spine) {
  const wide = (faces, W) => faces * face + (n - faces) * W + (n - 1) * SPINE_GAP;
  let W = spine;
  while (W > spine * 0.75 && wide(1, W) > room) W -= 1;
  if (wide(1, W) <= room) {
    const faces = new Set([at]);
    // D'abord la suite, puis ceux d'avant
    const order = [...Array.from({ length: n - at - 1 }, (_, i) => at + 1 + i), ...Array.from({ length: at }, (_, i) => at - 1 - i)];
    for (const i of order) {
      if (wide(faces.size + 1, W) > room) break;
      faces.add(i);
    }
    // Le reste de la planche élargit un peu les tranches
    if (faces.size < n) W = Math.min(Math.round(spine * 1.25), W + Math.floor((room - wide(faces.size, W)) / (n - faces.size)));
    return { W, faces, from: 0, to: n };
  }
  // Un « +3 » au bout où il en manque prend la place d'une tranche
  const spots = Math.max(0, Math.floor((room - face) / (W + SPINE_GAP)));
  let from = 0;
  let to = n;
  for (const cuts of [1, 2]) {
    const fit = Math.max(0, spots - cuts);
    from = Math.max(0, Math.min(at - Math.floor(fit / 2), n - 1 - fit));
    to = Math.min(n, from + fit + 1);
    if ((from > 0) + (to < n) <= cuts) break;
  }
  return { W, faces: new Set([at]), from, to };
}

const LicSpine = memo(function LicSpine({ g, cover, W, H, T, bright }) {
  const url = useCover(cover);
  const tint = useTint(cover);
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ width: W, height: H, borderRadius: 4, background: tint ? `color-mix(in oklab, ${tint.bg} 68%, #141417)` : T.surfaceContainerHighest, color: "rgba(255,255,255,0.93)" }}>
      <SpineFace g={g} status={g.status} url={url} T={T} size={[W, H]} dark={!bright} />
    </span>
  );
});
const LicFace = memo(function LicFace({ g, cover, W, H, T, lc, bright }) {
  const url = useCover(cover);
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ width: W, height: H, borderRadius: 5, boxShadow: "0 6px 16px rgba(0,0,0,0.55)" }}>
      <Cover cover={cover} T={T} radius={5} tint={lc} Icon={catIcon(g.category)} dim={g.status === "done" && !bright} />
      {!url && <span className="flex items-end" style={{ position: "absolute", inset: 0, padding: 10, fontSize: 13, lineHeight: "16px", fontWeight: 650, color: lc.text }}><span style={{ display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{g.name}</span></span>}
      <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.3), rgba(255,255,255,0.16) 2%, transparent 6%, transparent 97%, rgba(0,0,0,0.25))" }} />
      {g.status !== "todo" && url && (
        <span style={{ position: "absolute", right: 7, bottom: 7, borderRadius: 11, boxShadow: "0 1px 5px rgba(0,0,0,0.5)" }}>
          <StatusMark status={g.status} T={T} size={22} solid />
        </span>
      )}
    </span>
  );
});

const LicenceCard = memo(function LicenceCard({ f, coversKey, T, query, movable, celebrate, act, grab, room, compact }) {
  const desktop = useContext(Desktop);
  const pad = useShelfPad();
  useSupports();
  const covers = useMemo(() => new Map(JSON.parse(coversKey)), [coversKey]);
  const lc = useMemo(() => licColor(f, T), [f.color, f.id, T]);
  const flat = flatten(f.games);
  const total = flat.length;
  const done = flat.filter((g) => g.status === "done").length;
  const full = total > 0 && done === total;
  const now = nextStep(f.games);
  const q = query.trim().toLowerCase();
  const hit = q && !f.name.toLowerCase().includes(q) ? flat.find((g) => g.name.toLowerCase().includes(q)) : null;
  const at = Math.max(0, hit || now ? flat.findIndex((g) => g.id === (hit || now).id) : total - 1);
  const hl = { bg: T.primaryContainer, fg: T.onPrimaryContainer };
  const H = compact ? 124 : desktop ? 192 : 184;
  const face = Math.round(H * 0.75);
  const { W, faces, from, to } = useMemo(() => shelfPlan(total, at, room - pad * 2, face, compact ? 22 : 30), [total, at, room, face, compact, pad]);
  const more = (n) =>
    n > 0 && (
      <span className="shrink-0 flex items-center justify-center" style={{ width: W, height: H, fontSize: 12, fontWeight: 600, color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>
        +{n}
      </span>
    );
  return (
    <div data-flip="scale" data-licence={f.id} data-order={movable ? f.id : undefined} onPointerDown={movable ? (e) => grab(e, f.id) : undefined} className="lic relative min-w-0" style={{ borderRadius: desktop ? SHAPE.macCard : SHAPE.card }}>
      <button onClick={() => act.open(f.id)} onContextMenu={(e) => (desktop ? act.menuFranchise(e, f) : e.preventDefault())} className="w-full min-w-0 flex flex-col text-left" style={{ gap: compact ? 7 : 9, color: T.onSurface }}>
        <span className="flex flex-col min-w-0 w-full" style={{ padding: "0 4px" }}>
          <span className="flex items-baseline min-w-0" style={{ gap: 8 }}>
            <span className="flex-1 min-w-0 truncate" style={{ fontSize: compact ? 14 : desktop ? 16 : 18, lineHeight: compact ? "20px" : "24px", fontWeight: 650 }}>{highlightMatch(f.name, query, hl)}</span>
            {total > 0 && <span className="shrink-0" style={{ fontSize: 13, fontWeight: 600, color: full ? PLATINUM : T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>{done}/{total}</span>}
          </span>
          <span className="flex items-center min-w-0" style={{ gap: 6, fontSize: compact ? 12 : 13, lineHeight: "18px", color: full ? PLATINUM : T.onSurfaceVariant }}>
            {now && now.status !== "todo" && !hit && <StatusMark status={now.status} T={T} size={14} />}
            {full && !hit && <Trophy size={compact ? 14 : 16} color={PLATINUM} />}
            <span className="truncate">{hit ? highlightMatch(hit.name, query, hl) : now ? (now.status === "todo" ? `${done ? "Ensuite" : "Pour commencer"} : ${now.name}` : now.name) : full ? "Platine" : total ? "Le reste est abandonné" : "Vide pour l'instant"}</span>
          </span>
        </span>
        <span className="lic-shelf relative block w-full">
          <Plank T={T} contained tall={H}>
            {room > 0 && more(from)}
            {room > 0 &&
              flat.slice(from, to).map((g, i) => {
                const props = { g: g.platform ? { ...g, console: g.platform } : g, cover: covers.get(g.id), H, T, bright: full };
                return faces.has(from + i) ? <LicFace key={g.id} {...props} W={face} lc={lc} /> : <LicSpine key={g.id} {...props} W={W} />;
              })}
            {room > 0 && more(total - to)}
            {!total && (
              <span className="flex items-center justify-center w-full" style={{ height: H, color: T.onSurfaceVariant }}>
                <Plus size={28} />
              </span>
            )}
          </Plank>
          {celebrate && <Burst lc={lc} T={T} />}
        </span>
      </button>
    </div>
  );
});

// Les licences ; se réorganisent en les faisant glisser
function LicenceGrid({ list, cardProps, movable, onOrder, compact, scope, startY }) {
  const desktop = useContext(Desktop);
  const fits = useColumns(compact ? 250 : 400, 24);
  const columns = desktop ? fits : compact ? 2 : 1;
  const gap = desktop ? 24 : 12;
  const drag = useReorder({ axis: "grid", buzz, onDrop: (key, to, keys) => onOrder(moveKey(keys, key, to)) });
  const down = useRef(null);
  down.current = drag.onDown;
  const grab = useMemo(() => (e, id) => down.current(e, id), []);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = drag.ref.current;
    const read = () => setWidth(el.clientWidth);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const room = width ? Math.floor((width - gap * (columns - 1)) / columns) : 0;
  const many = useGradual(list.length, `${scope} ${compact}`, (y) => columns * Math.ceil(y / (compact ? 190 : 270)), columns, startY);
  return (
    <div ref={drag.ref} className="grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: desktop ? `28px ${gap}px` : `${compact ? 20 : 26}px ${gap}px` }}>
      {list.slice(0, many).map((f) => (
        <LicenceCard key={f.id} {...cardProps(f)} movable={movable} grab={grab} room={room} compact={compact} />
      ))}
    </div>
  );
}

// Un jeu d'une licence : même jaquette et même coche que dans Collection, avec son numéro
const GameTile = memo(function GameTile({ g, fid, n, cover, own, lc, T, query, compact, justAdded, act, grab }) {
  const desktop = useContext(Desktop);
  useSupports();
  const done = g.status === "done";
  const have = own && own !== "missing";
  const support = ((have && own !== "owned" ? own : g.platform) || "").split(" · ");
  const label = support.length > 1 ? `${support[0]} +${support.length - 1}` : support[0];
  const info = [done && g.doneAt ? `Terminé en ${fmtMonth(g.doneAt)}` : null, g.note || null].filter(Boolean).join(" · ");
  const badge = { minWidth: 24, height: 24, padding: "0 6px", boxSizing: "border-box", borderRadius: 12 };
  return (
    <div data-flip="scale" data-game={g.id} data-order={g.id} onPointerDown={(e) => grab(e, g.id)} className="tile relative min-w-0" style={{ borderRadius: desktop ? SHAPE.macCard : SHAPE.card, animation: justAdded ? `itemIn 300ms ${EASE}` : undefined }}>
      <button onClick={() => act.editGame(fid, g)} onContextMenu={(e) => (desktop ? act.menuGame(e, fid, g) : e.preventDefault())} className="w-full min-w-0 flex flex-col text-left" style={{ gap: 6, color: T.onSurface }}>
        <span className="relative block w-full">
          <span className="block" style={{ borderRadius: desktop ? SHAPE.macCard : SHAPE.card, boxShadow: g.status === "playing" ? `0 0 0 2px ${T.surface}, 0 0 0 4px ${PLAYING}` : "none", transition: "box-shadow 200ms ease" }}>
            <Cover cover={cover} T={T} radius={desktop ? SHAPE.macCard : SHAPE.card} tint={lc} Icon={catIcon(g.category)} dim={done} />
          </span>
          <span className="flex items-center justify-center" style={{ ...badge, position: "absolute", left: 8, top: 8, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{n}</span>
        </span>
        <span className="flex flex-col min-w-0 w-full" style={{ padding: g.link ? "0 26px 0 2px" : "0 2px" }}>
          <span className={done ? "done-name" : undefined} style={{ fontSize: 13.5, lineHeight: "18px", fontWeight: 550, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>
            {highlightMatch(g.name, query, { bg: T.primaryContainer, fg: T.onPrimaryContainer })}
          </span>
          {(desktop || !compact) && <Caption T={T} console={support[0]} title={have ? `Dans ta collection · ${support.join(" · ")}` : undefined}>{[label, own === "missing" && !done && "À acheter"].filter(Boolean).join(" · ")}</Caption>}
          {info && !compact && <span style={{ fontSize: 12, lineHeight: "16px", color: T.onSurfaceVariant, overflowWrap: "anywhere" }}>{info}</span>}
        </span>
      </button>
      {/* Même calque que la jaquette, pour poser la coche et le lien par-dessus */}
      <span className="flex items-end justify-end" style={{ position: "absolute", left: 0, right: 0, top: 0, aspectRatio: "3 / 4", pointerEvents: "none" }}>
        <DoneCheck g={g} status={g.status} onToggle={() => act.cycle(fid, g.id)} T={T} inset={8} />
        {g.link && (
          <button onClick={() => openLink(g.link)} aria-label={`Ouvrir le lien de ${g.name}`} title={desktop ? "Ouvrir le lien" : undefined} className="flex items-center justify-center" style={{ position: "absolute", right: 0, top: "100%", width: 26, height: 30, color: T.primary, pointerEvents: "auto" }}>
            <ExternalLink size={16} />
          </button>
        )}
      </span>
    </div>
  );
});

function GameGrid({ f, items, first, lc, T, query, compact, covers, own, justAddedGameId, act, onOrder, onAdd, addLabel }) {
  const desktop = useContext(Desktop);
  const columns = useColumns(compact ? 124 : 158, 16);
  const drag = useReorder({ axis: "grid", buzz, onDrop: (key, to, keys) => onOrder(moveKey(keys, key, to)) });
  const down = useRef(null);
  down.current = drag.onDown;
  const grab = useMemo(() => (e, id) => down.current(e, id), []);
  return (
    <div ref={drag.ref} className="grid" style={{ gridTemplateColumns: `repeat(${desktop ? columns : compact ? 4 : 3}, minmax(0, 1fr))`, gap: desktop ? "20px 16px" : "16px 10px" }}>
      {items.map((g) => (
        <GameTile key={g.id} g={g} fid={f.id} n={first.get(g.id)} cover={covers.get(g.id)} own={own.get(g.id)} lc={lc} T={T} query={query} compact={compact} justAdded={justAddedGameId === g.id} act={act} grab={grab} />
      ))}
      {onAdd && (
        <button data-flip="scale" onClick={onAdd} className="m3-btn w-full flex flex-col items-center justify-center" style={{ aspectRatio: "3 / 4", gap: 6, borderRadius: desktop ? SHAPE.macCard : SHAPE.card, background: T.surfaceContainer, fontSize: 13, fontWeight: 500, color: T.onSurfaceVariant }}>
          <Plus size={24} color={T.primary} />
          {addLabel}
        </button>
      )}
    </div>
  );
}

// Page d'une licence : où tu en es, puis tous ses jeux dans l'ordre
function LicencePage({ f, hero, coversKey, ownKey, T, query, compact, hideCompleted, celebrate, justAddedGameId, act }) {
  const desktop = useContext(Desktop);
  const covers = useMemo(() => new Map(JSON.parse(coversKey)), [coversKey]);
  const own = useMemo(() => new Map(ownKey ? JSON.parse(ownKey) : []), [ownKey]);
  const lc = useMemo(() => licColor(f, T), [f.color, f.id, T]);
  const flat = flatten(f.games);
  const groups = CATEGORIES.map((c) => ({ ...c, all: flat.filter((g) => normalizeCategory(g.category) === c.key) })).filter((c) => c.all.length);
  return (
    <>
      {hero && (
        <div className="relative" style={{ margin: desktop ? 0 : "0 -16px" }}>
          <HeroText x={hero} T={T}>{celebrate && <Burst lc={lc} T={T} />}</HeroText>
        </div>
      )}
      {!flat.length && (
        <div className="flex flex-col items-center text-center" style={{ gap: 12, padding: "56px 16px" }}>
          <Gamepad2 size={48} color={T.primary} />
          <span style={{ fontSize: 18, fontWeight: 600 }}>Aucun jeu pour l'instant</span>
          <span style={{ fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant }}>Ajoute les jeux de cette licence, dans l'ordre où tu veux les faire.</span>
          <Btn T={T} kind="primary" onClick={() => act.openAdd(f.id)} icon={<Plus size={desktop ? 18 : 20} />}>Ajouter un jeu</Btn>
        </div>
      )}
      {groups.map((c, i) => {
        const items = hideCompleted ? c.all.filter((g) => g.status !== "done") : c.all;
        const final = i === groups.length - 1;
        return (
          <section key={c.key} style={{ marginTop: desktop ? 26 : 22 }}>
            <div data-flip="move" style={{ marginBottom: 8 }}>
              <RowHead T={T} mark={<c.Icon size={20} color={T.primary} />} label={c.label} count={c.all.length} />
            </div>
            {hideCompleted && !items.length && <p className="m-0" style={{ fontSize: 14, color: T.onSurfaceVariant, marginBottom: 12 }}>Tout est terminé ici. Les jeux terminés sont masqués.</p>}
            <GameGrid
              f={f}
              items={items}
              first={new Map(c.all.map((g, k) => [g.id, k + 1]))}
              lc={lc}
              T={T}
              query={query}
              compact={compact}
              covers={covers}
              own={own}
              justAddedGameId={justAddedGameId}
              act={act}
              onOrder={(keys) => act.orderGames(f.id, c.key, keys)}
              onAdd={final ? () => act.openAdd(f.id) : null}
              addLabel="Ajouter"
            />
          </section>
        );
      })}
    </>
  );
}

const alphabet = new Intl.Collator("fr", { sensitivity: "base", numeric: true }); // bien plus rapide que localeCompare
// Façons de trier la collection
const SORTS = [
  ["az", "De A à Z"],
  ["za", "De Z à A"],
  ["console", "Par console"],
  ["status", "Avancement"],
  ["recent", "Ajout récent"],
  ["manual", "Mon ordre"],
];
const STATUS_ORDER = ["playing", "paused", "todo", "done", "dropped"];
function arrange(items, sort, statuses) {
  if (sort === "manual") return items;
  const list = [...items].sort(byName);
  if (sort === "za") return list.reverse();
  const rank = {
    console: (g) => groupRank(consoleGroup(g.console)),
    status: (g) => STATUS_ORDER.indexOf(statuses.get(g.id) || "todo"),
    recent: (g) => -(g.at || 0),
  }[sort];
  return rank ? list.sort((a, b) => rank(a) - rank(b)) : list;
}
const byName = (a, b) => alphabet.compare(a.name, b.name);

// Les trois façons de voir la collection, avec le code gardé sur l'appareil
const LAYOUTS = [
  ["grid", "Afficher en grille", "1", LayoutGrid],
  ["list", "Afficher en liste", "0", List],
  ["shelf", "Afficher en étagère", "2", Shelf],
];

// Mac : les trois côte à côte. Téléphone : un bouton qui passe à la suivante
// Mode observation : toutes les jaquettes en clair, sans les coches. Éteint, les jeux terminés s'assombrissent
function ObserveBtn({ on, onClick, T }) {
  const desktop = useContext(Desktop);
  const label = on ? "Quitter le mode observation" : "Mode observation";
  return (
    <button onClick={onClick} aria-pressed={on} aria-label="Mode observation" title={desktop ? label : undefined} className="m3-btn shrink-0 flex items-center justify-center" style={{ ...(desktop ? { width: 34, height: 34, borderRadius: SHAPE.mac } : ICON_BUTTON(false)), background: on ? T.primaryContainer : "transparent", color: on ? T.onPrimaryContainer : desktop ? T.onSurfaceVariant : T.primary }}>
      <Eye size={desktop ? 24 : 22} />
    </button>
  );
}

function LayoutPick({ T, value, onPick }) {
  const desktop = useContext(Desktop);
  if (!desktop) {
    const [id, label, , Icon] = LAYOUTS[(LAYOUTS.findIndex(([x]) => x === value) + 1) % LAYOUTS.length];
    return (
      <IconBtn onClick={() => onPick(id)} label={label} T={T}>
        <Icon size={24} />
      </IconBtn>
    );
  }
  return (
    <div role="group" aria-label="Affichage" className="shrink-0 flex" style={{ padding: 2, gap: 2, borderRadius: SHAPE.mac + 2, background: T.surfaceContainer }}>
      {LAYOUTS.map(([id, label, , Icon]) => (
        <button key={id} onClick={() => onPick(id)} aria-label={label} title={label} aria-pressed={id === value} className="m3-btn flex items-center justify-center" style={{ width: 34, height: 30, borderRadius: SHAPE.mac, background: id === value ? T.surfaceContainerHighest : "transparent", color: id === value ? T.onSurface : T.onSurfaceVariant }}>
          <Icon size={20} />
        </button>
      ))}
    </div>
  );
}

// --- Étagère : les jeux rangés sur la tranche, dans une boîte à la taille de leur console ---
const SPINE_GAP = 3;
const useShelfPad = () => (useContext(ShelfLook) === "plain" ? 0 : 14); // le style simple n'a pas de cadre
const BOX = { ds: [0.74, 1.12], "3ds": [0.74, 1], switch: [1, 0.76], "switch 2": [1, 0.76], gog: [1.06, 1], pc: [1.06, 1] }; // hauteur, épaisseur (boîte PS5 = 1)
function boxOf(name, desktop) {
  const support = findSupport(name || "");
  const [h, w] = (support && BOX[support.id]) || (isCart(name) ? BOX["3ds"] : [1, 1]); // « DS/3DS », pas encore rangé, a la même boîte
  const tall = Math.round((desktop ? 270 : 288) * h);
  return [tall, Math.round((desktop ? 32 : 36) * w), tall];
}
// Les boîtes DS et 3DS : plus larges que hautes
const isCart = (name) => /^3?DS\b/i.test(name || "");

// n : place dans l'année ou dans la liste (Journal). status absent : une année du Journal, tout y est fini
function SpineFace({ g, n, status, url, T, size: [W, H], dark }) {
  const look = consoleColor(g.console) || { bg: T.surfaceContainerHighest, fg: T.onSurface };
  const Mark = statusIcon(status);
  const label = g.console || "";
  const band = label.length > 3 ? 52 : 26;
  const art = url ? W * 1.15 : 0;
  const room = H - band - art - 18;
  // Un titre court tient sur une ligne ; un long passe sur deux, en plus petit
  const one = g.name.length * 7.1 <= room;
  const size = one ? 13 : g.name.length * 3.3 <= room ? 11.5 : 10.5;
  const marks = [
    g.want && ["transparent", "#fff", <ShoppingBag key="want" size={13} />],
    n !== undefined && ["rgba(0,0,0,0.78)", "#fff", n],
    status && status !== "todo" && (status === "done" ? ["transparent", "#fff", <Mark key="mark" size={15} />] : [statusLook(T)[status][0], statusLook(T)[status][1], <Mark key="mark" size={11} />]),
  ].filter(Boolean);
  return (
    <>
      {url && <span className="absolute" style={{ left: 0, right: 0, bottom: 0, height: art * 1.65, backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "50% 30%", opacity: 0.85, WebkitMaskImage: "linear-gradient(transparent, #000 75%)", maskImage: "linear-gradient(transparent, #000 75%)" }} />}
      <span className="absolute" style={{ left: 0, right: 0, top: 0, height: 3, background: look.bg, opacity: 0.9 }} />
      <span className="absolute flex items-center justify-center" style={{ left: 0, right: 0, top: 3, height: band, color: "rgba(255,255,255,0.62)", fontSize: 9.5, lineHeight: "12px", fontWeight: 650, letterSpacing: "0.1px" }}>
        <span className="truncate" style={label.length > 3 ? { writingMode: "vertical-rl", maxHeight: band - 8 } : undefined}>{label}</span>
      </span>
      <span className="absolute flex items-center" style={{ left: W, top: band + 9, width: room, height: W, transform: "rotate(90deg)", transformOrigin: "0 0" }}>
        <span style={{ fontSize: size, lineHeight: `${Math.round(size * 1.15)}px`, fontWeight: 600, display: "-webkit-box", WebkitLineClamp: one ? 1 : 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>{g.name}</span>
      </span>
      {/* Le relief de la boîte : une arête claire à gauche, l'ombre à droite */}
      <span className="absolute" style={{ inset: 0, background: "linear-gradient(90deg, rgba(255,255,255,0.1), transparent 9%, transparent 86%, rgba(0,0,0,0.22))" }} />
      <span aria-hidden="true" className={dark && status === "done" ? "veil veil-on" : "veil"} />
      {marks.length > 0 && (
        <span className="absolute flex flex-col items-center" style={{ left: 0, right: 0, bottom: 6, gap: 3 }}>
          {marks.map(([bg, fg, what], i) => (
            <span key={i} className={i === marks.length - 1 && status && status !== "todo" ? "done-check flex items-center justify-center" : "flex items-center justify-center"} style={{ minWidth: 18, height: 18, padding: typeof what === "number" ? "0 4px" : 0, boxSizing: "border-box", borderRadius: 9, background: bg, color: fg, fontSize: 10.5, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {what}
            </span>
          ))}
        </span>
      )}
    </>
  );
}

const Spine = memo(function Spine({ g, n, status, open, T, onPick, onMenu, grab }) {
  const desktop = useContext(Desktop);
  useSupports();
  const pic = picOf(g);
  const url = useCover(pic);
  const tint = useTint(pic);
  const [, W, H] = boxOf(g.console, desktop);
  return (
    <div data-order={grab ? g.id : undefined} data-spine={g.id} onPointerDown={grab ? (e) => grab(e, g.id) : undefined} className="spine shrink-0" style={{ height: H }}>
      <button
        onClick={() => onPick(g.id)}
        onContextMenu={(e) => (desktop ? onMenu(e, g) : e.preventDefault())}
        aria-expanded={open}
        aria-label={[[g.name, g.console, g.want && "à acheter"].filter(Boolean).join(", "), status && lower(STATUS_LABEL[status])].filter(Boolean).join(" : ")}
        title={desktop ? g.name : undefined}
        className="spine-box relative block shrink-0 overflow-hidden text-left"
        style={{
          width: W,
          height: H,
          contentVisibility: "auto", // hors de l'écran, une tranche ne coûte rien
          visibility: open ? "hidden" : undefined, // elle est sortie : sa place reste vide
          borderRadius: 4,
          background: tint ? `color-mix(in oklab, ${tint.bg} 68%, #141417)` : T.surfaceContainerHighest,
          color: "rgba(255,255,255,0.93)",
          boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
        }}
      >
        <SpineFace g={g} n={n} status={status} url={url} T={T} size={[W, H]} dark />
      </button>
    </div>
  );
});

// La boîte sortie, au milieu de l'écran (voir case3d.jsx)
function OpenCase({ g, n, status, T, onEdit, onMenu, onToggleDone, onGone }) {
  const desktop = useContext(Desktop);
  const pic = picOf(g);
  const url = useCover(pic);
  const tint = useTint(pic);
  const [, W, H] = boxOf(g.console, desktop);
  const first = useRef(status);
  const look = consoleColor(g.console) || { bg: T.surfaceContainerHighest, fg: T.onSurface };
  return (
    <CaseStage
      g={g}
      url={url}
      tint={tint}
      look={look}
      T={T}
      desktop={desktop}
      font={FONT}
      shelf={[W, H]}
      spine={(dark) => <SpineFace g={g} n={n} status={status} url={url} T={T} size={[W, H]} dark={dark} />}
      done={status === "done" && first.current !== "done"}
      onMenu={(e) => onMenu(e, g)}
      onGone={onGone}
      actions={
        <>
          {onToggleDone && (
            <button role="checkbox" aria-checked={status === "done" ? true : status === "todo" ? false : "mixed"} aria-label={`${g.name} : ${lower(STATUS_LABEL[status])}`} title={desktop ? `Un clic : ${lower(STATUS_LABEL[nextOf(status)])}` : undefined} onClick={() => ((first.current = status), onToggleDone(g))} className="m3-btn press shrink-0 flex items-center justify-center" style={{ ...BUTTON(desktop), gap: 8, padding: "0 16px 0 10px", background: "rgba(255,255,255,0.14)", color: "#fff" }}>
              <StatusMark status={status} T={T} size={20} />
              {STATUS_LABEL[status]}
            </button>
          )}
          <Btn T={T} kind="primary" onClick={() => onEdit(g)}>Voir la fiche</Btn>
        </>
      }
    />
  );
}

// Une planche et ses boîtes. Trop longue, elle défile de gauche à droite
function Plank({ children, T, scrollRef, contained, full, tall }) {
  const desktop = useContext(Desktop);
  const style = useContext(ShelfLook);
  const pad = useShelfPad();
  const decor = shelfLook(style, T);
  const top = pad ? 18 : 12;
  return (
    <div style={pad ? { borderRadius: `${desktop ? SHAPE.macCard : SHAPE.row}px ${desktop ? SHAPE.macCard : SHAPE.row}px 0 0`, background: decor.back, boxShadow: decor.ring } : undefined}>
      <div ref={scrollRef} className={`no-scrollbar flex items-end ${contained ? "" : "overflow-x-auto"}`} style={{ minHeight: tall ? tall + top : undefined, boxSizing: "border-box", gap: SPINE_GAP, padding: `${top}px ${pad}px 0`, justifyContent: full ? "space-between" : undefined }}>
        {children}
      </div>
      <div style={pad ? { position: "relative", height: 9, borderRadius: "0 0 4px 4px", background: decor.board, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14), 0 6px 14px rgba(0,0,0,0.4)" } : { height: 3, borderRadius: 2, background: T.surfaceContainerHighest, boxShadow: "0 10px 18px rgba(0,0,0,0.5)" }} />
    </div>
  );
}

// Une rangée qui défile de gauche à droite : ce qui se range en glissant, et s'il reste des jeux de chaque côté
function useRow(onOrder, ...deps) {
  const drag = useReorder({ axis: "x", buzz, lift: () => ({ contentVisibility: "visible" }), onDrop: (key, to, keys) => onOrder(moveKey(keys, key, to)) });
  const down = useRef(null);
  down.current = drag.onDown;
  const grab = useMemo(() => (onOrder ? (e, id) => down.current(e, id) : undefined), [!onOrder]);
  const [ends, setEnds] = useState([false, false]);
  useEffect(() => {
    const el = drag.ref.current;
    const read = () => {
      const next = [el.scrollLeft > 4, el.scrollLeft + el.clientWidth < el.scrollWidth - 4];
      setEnds((was) => (was[0] === next[0] && was[1] === next[1] ? was : next));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      watch.disconnect();
    };
  }, deps);
  return { ref: drag.ref, grab, ends };
}
const STILL = { ends: [false, false] }; // rien à faire défiler
const ConsoleBar = ({ name }) => <span className="shrink-0" style={{ width: 4, height: 18, marginRight: 3, borderRadius: 2, background: consoleColor(name).bg }} />;
// Le titre d'une rangée. Sur Mac, deux flèches pour avancer sans pavé tactile
function RowHead({ T, mark, label, count, onOpen, hint, row = STILL, action }) {
  const desktop = useContext(Desktop);
  const slide = (way) => row.ref.current.scrollBy({ left: way * row.ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="flex items-center" style={{ height: desktop ? 36 : 44, gap: 2 }}>
      <button onClick={onOpen} disabled={!onOpen} title={desktop && onOpen ? hint : undefined} className="m3-btn flex items-center min-w-0" style={{ height: 36, gap: 7, padding: "0 8px", marginLeft: -8, borderRadius: 10, color: T.onSurface }}>
        {mark}
        <span className="truncate" style={{ fontSize: desktop ? 19 : 21, fontWeight: 700, letterSpacing: "-0.4px" }}>{label}</span>
        <span style={{ fontSize: 14, fontWeight: 500, color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>{count}</span>
        {onOpen && <ChevronRight size={19} color={T.onSurfaceVariant} />}
      </button>
      <span className="flex-1" />
      {desktop && (row.ends[0] || row.ends[1]) && [[-1, row.ends[0]], [1, row.ends[1]]].map(([way, can]) => (
        <button key={way} onClick={() => slide(way)} disabled={!can} aria-label={`${way < 0 ? "Reculer" : "Avancer"} dans ${label}`} className="m3-btn shrink-0 flex items-center justify-center" style={{ ...ICON_BUTTON(true), color: T.onSurfaceVariant, opacity: can ? 1 : 0.35 }}>
          <ChevronRight size={20} style={{ transform: way < 0 ? "scaleX(-1)" : undefined }} />
        </button>
      ))}
      {action}
    </div>
  );
}

// Toutes les consoles : une planche par console
// head : une planche par avancement, avec sa coche et son nom
function ConsoleShelf({ name, head, list, many, spine, onOrder, onOpen, T }) {
  const desktop = useContext(Desktop);
  const row = useRow(onOrder, list.length, many);
  const label = head ? head.label : name || "Sans console";
  return (
    <section aria-label={label}>
      <RowHead T={T} mark={head ? head.mark : name && <ConsoleBar name={name} />} label={label} count={list.length} onOpen={name ? () => onOpen(name) : undefined} hint="Voir toute l'étagère" row={row} />
      <Plank T={T} scrollRef={row.ref} tall={Math.max(...list.map((x) => boxOf(x.g.console, desktop)[2]))}>
        {list.slice(0, many).map(({ g }) => spine(g, row.grab))}
      </Plank>
    </section>
  );
}

// Une seule console : ses jeux remplissent autant de planches qu'il faut
function FullShelf({ list, spine, onOrder, T, scope, startY }) {
  const desktop = useContext(Desktop);
  const pad = useShelfPad();
  const drag = useReorder({ axis: "grid", buzz, onDrop: (key, to, keys) => onOrder(moveKey(keys, key, to), key) });
  const down = useRef(null);
  down.current = drag.onDown;
  const grab = useMemo(() => (onOrder ? (e, id) => down.current(e, id) : undefined), [!onOrder]);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = drag.ref.current;
    const read = () => setWidth(el.clientWidth);
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const rows = useMemo(() => {
    const out = [];
    let left = 0;
    if (width) {
      list.forEach((x) => {
        const w = boxOf(x.g.console, desktop)[1] + SPINE_GAP;
        if (!out.length || left < w) {
          out.push([]);
          left = width - pad * 2 + SPINE_GAP;
        }
        out[out.length - 1].push(x);
        left -= w;
      });
    }
    return out;
  }, [list, width, desktop, pad]);
  const many = useGradual(rows.length, scope, (y) => Math.ceil(y / 240) + 1, 1, startY);
  return (
    <div ref={drag.ref} className="flex flex-col" style={{ gap: desktop ? 20 : 16 }}>
      {rows.slice(0, many).map((row, i) => (
        <Plank key={i} T={T} contained tall={Math.max(...row.map((x) => boxOf(x.g.console, desktop)[2]))} full={i < rows.length - 1}>
          {row.map(({ g }) => spine(g, grab))}
        </Plank>
      ))}
    </div>
  );
}

function Shelves({ list, groups, heads, wantsLast, single, T, statuses, ranks, onEdit, onMenu, onToggleDone, onOrder, onOpen, scope, startY }) {
  const desktop = useContext(Desktop);
  const [opened, setOpened] = useState(null); // la boîte sortie
  const pick = useMemo(() => (id) => setOpened((was) => was || id), []);
  const statusOf = (g) => (statuses ? statuses.get(g.id) || "todo" : undefined);
  const spine = (g, grab) => <Spine key={g.id} g={g} n={ranks && ranks.get(g.id)} status={statusOf(g)} open={opened === g.id} T={T} onPick={pick} onMenu={onMenu} grab={grab} />;
  const own = opened && list.find((x) => x.g.id === opened);
  // Supprimé, ou caché par un filtre : plus rien à montrer
  useEffect(() => {
    if (opened && !own) setOpened(null);
  }, [opened, !own]);
  const stage = own && <OpenCase key={opened} g={own.g} n={ranks && ranks.get(opened)} status={statusOf(own.g)} T={T} onEdit={onEdit} onMenu={onMenu} onToggleDone={onToggleDone} onGone={() => setOpened(null)} />;
  // Ce qui reste à acheter va au bout de la planche, dans l'ordre de A à Z
  const rowed = useMemo(() => (!wantsLast ? list : [...list.filter((x) => !x.g.want), ...list.filter((x) => x.g.want)]), [list, wantsLast]);
  // Dans l'ordre du menu ; les consoles qu'on y a cachées viennent après
  const shelves = useMemo(() => {
    const by = new Map(groups.map(([name]) => [name, []]));
    rowed.forEach((x) => (by.has(x.group) ? by.get(x.group).push(x) : by.set(x.group, [x])));
    return [...by].filter(([, games]) => games.length);
  }, [rowed, groups]);
  const full = !heads && (single || shelves.length === 1);
  const inView = Math.ceil(window.innerWidth / (desktop ? 28 : 32)) + 1; // tranches visibles sur une planche
  const many = useGradual(full ? 0 : Math.max(...shelves.map(([, games]) => games.length), inView + 1), scope, () => inView, 12);
  if (full)
    return (
      <>
        <FullShelf list={rowed} spine={spine} onOrder={onOrder} T={T} scope={scope} startY={startY} />
        {stage}
      </>
    );
  const near = ((startY || 0) + window.innerHeight) / 300; // planches visibles à l'ouverture
  return (
    <div className="flex flex-col" style={{ gap: desktop ? 26 : 22 }}>
      {stage}
      {shelves.map(([name, games], i) => (
        <ConsoleShelf many={many > inView || i < near ? many : 0} key={name || "?"} name={name} head={heads && heads[name]} list={games} spine={spine} onOrder={onOrder} onOpen={onOpen} T={T} />
      ))}
    </div>
  );
}

// Mac : les consoles restent toujours sous la main. À droite, les autres filtres en cours, à enlever d'un clic
function PillRow({ T, chips, children }) {
  const on = chips.filter(Boolean);
  return (
    <div data-pills className="flex items-center" style={{ gap: 12, margin: "-4px 0 12px" }}>
      <div className="no-scrollbar flex-1 min-w-0 overflow-x-auto" style={{ padding: "4px 0" }}>{children}</div>
      {on.map(([label, mark, off]) => (
        <button key={label} onClick={off} aria-label={`Enlever le filtre ${label}`} title="Enlever ce filtre" className="m3-btn shrink-0 flex items-center" style={{ ...BUTTON(true), gap: 6, padding: mark ? "0 8px 0 10px" : "0 8px 0 12px", background: T.surfaceContainerHighest, color: T.onSurface, animation: `homeIn ${FOLD_MS}ms ease` }}>
          {mark}
          {label}
          <X size={16} color={T.onSurfaceVariant} />
        </button>
      ))}
    </div>
  );
}

// Des jeux en grille ou en liste, à glisser pour les ranger. many : combien en afficher pour l'instant
function GameList({ shown, many, layout, columns, lettered, statuses, T, query, onEdit, onMenu, onToggleDone, onOrder }) {
  const desktop = useContext(Desktop);
  const drag = useReorder({ axis: "grid", buzz, lift: () => ({ contentVisibility: "visible", borderRadius: `${desktop ? SHAPE.macCard : SHAPE.card}px` }), onDrop: (key, to, keys) => onOrder(moveKey(keys, key, to)) });
  useTileHeight(drag.ref, layout, columns, shown.length > 0);
  const down = useRef(null);
  down.current = drag.onDown;
  const hold = useMemo(() => (e, id) => down.current(e, id), []);
  const grab = query.trim() ? undefined : hold;
  const row = { T, query, onEdit, onMenu, onToggleDone, grab };
  let prev = "";
  if (layout === "grid")
    return (
      <div ref={drag.ref} key="grid" className="grid" style={{ gridTemplateColumns: desktop ? `repeat(${columns}, minmax(0, 1fr))` : "repeat(auto-fill, minmax(min(30%, 150px), 1fr))", gap: desktop ? "20px 16px" : "16px 10px" }}>
        {shown.slice(0, many).map(({ g }) => (
          <CollectionTile key={g.id} g={g} status={statuses.get(g.id) || "todo"} {...row} />
        ))}
      </div>
    );
  return (
    <div ref={drag.ref} key="list" className={`flex flex-col ${desktop ? "" : "mx-auto max-w-2xl"}`} style={{ gap: desktop ? 1 : 2 }}>
      {shown.slice(0, many).map(({ g, forms }, i) => {
        const l = letterOf(forms);
        const first = lettered ? l !== prev : i === 0;
        prev = l;
        const last = i === shown.length - 1 || (lettered && letterOf(shown[i + 1].forms) !== l);
        return <CollectionRow key={g.id} g={g} status={statuses.get(g.id) || "todo"} letter={!lettered ? null : first ? l : ""} first={first} last={last} {...row} />;
      })}
    </div>
  );
}

// --- La vitrine : le jeu du moment en grand, puis des rangées d'affiches ---
// Place le sujet de l'image dans un cadre large de w et haut de h : at = 0.5 au milieu, 0.7 plutôt à droite
const ART_RATIO = 3840 / 1240;
const aim = (art, w, h, at) => {
  const wide = h * ART_RATIO;
  return wide <= w ? "50% 40%" : `${Math.round(Math.min(1, Math.max(0, (art.x * wide - at * w) / (wide - w))) * 100)}% 40%`;
};
// Derrière le haut de la page : la grande image du jeu, qui bouge lentement et s'éloigne au défilement.
// Sans grande image, son affiche reste petite et nette sur un fond flou : jamais étirée. quiet : juste une ambiance, pour le Journal
function ArtLayer({ cover, T, quiet }) {
  const desktop = useContext(Desktop);
  const url = useCover(cover);
  const tint = useTint(cover);
  const art = useArt(cover);
  const h = desktop ? 640 : 580;
  const side = useContext(Rail) ? RAIL_W : SIDEBAR_W; // l'image passe aussi sous la barre latérale
  const w = window.innerWidth;
  const color = tint ? `color-mix(in oklab, ${tint.bg} ${quiet ? 22 : 38}%, ${T.surface})` : quiet ? T.surface : T.surfaceContainer;
  const mid = `color-mix(in oklab, ${color} 50%, ${T.surface})`; // la couleur de la page là où l'image s'arrête
  const tall = quiet ? 420 : h;
  const blur = { position: "absolute", inset: -70, backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "50% 25%", filter: "blur(44px) saturate(1.35)", opacity: 0.7 };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: T.surface, animation: "homeIn 220ms ease" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${color}, ${mid} ${tall}px, ${T.surface} 1440px)` }} />
      <div className="art-away" style={{ position: "absolute", left: 0, right: 0, top: 0, height: tall, overflow: "hidden" }}>
        {art ? (
          <div key={art.url} style={{ position: "absolute", inset: 0, animation: "homeIn 220ms ease" }}>
            <div className="art-drift" style={{ position: "absolute", inset: 0, backgroundImage: `url("${art.url}")`, backgroundSize: "cover", backgroundPosition: aim(art, w, h, desktop ? 0.7 : 0.5) }} />
          </div>
        ) : (
          url && <div style={blur} />
        )}
        {!quiet && <div style={{ position: "absolute", inset: 0, background: desktop ? `linear-gradient(90deg, rgba(0,0,0,0.66), rgba(0,0,0,0.7) ${side}px, rgba(0,0,0,0.34) calc(${side}px + 30%), transparent calc(${side}px + 52%)), linear-gradient(rgba(0,0,0,0.5), transparent 130px)` : "linear-gradient(rgba(0,0,0,0.5), transparent 130px)" }} />}
        <div style={{ position: "absolute", inset: "0 0 -1px", background: quiet ? `linear-gradient(color-mix(in oklab, ${color} 50%, transparent), ${mid})` : `linear-gradient(transparent ${desktop ? 50 : 48}%, ${mid} ${desktop ? 100 : 97}%)` }} />
        {!art && art !== undefined && url && !quiet && (!desktop || w > 900) && (
          <div style={{ position: "absolute", animation: "homeIn 220ms ease", aspectRatio: "3 / 4", backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "50% 0%", borderRadius: 16, boxShadow: "0 24px 60px rgba(0,0,0,0.6)", ...(desktop ? { right: "8%", top: 96, width: isSharp(cover) ? 268 : 224 } : { left: "50%", top: 80, width: "min(156px, 15.6vh)", transform: "translateX(-50%)" }) }} />
        )}
      </div>
    </div>
  );
}
// Le nouveau jeu apparaît en fondu par-dessus l'ancien
function HeroArt({ cover, T, quiet }) {
  const [layers, setLayers] = useState([cover]);
  useEffect(() => {
    setLayers((was) => (was[was.length - 1] === cover ? was : [was[was.length - 1], cover]));
    const t = setTimeout(() => setLayers([cover]), 300);
    return () => clearTimeout(t);
  }, [cover]);
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1500, maxHeight: "100%", zIndex: -1, overflow: "hidden", pointerEvents: "none" }}>
      {layers.map((c) => (
        <ArtLayer key={c || "?"} cover={c} T={T} quiet={quiet} />
      ))}
    </div>
  );
}

// Le vrai logo du jeu s'il existe, sinon son nom
function GameTitle({ name, cover, size, small }) {
  const desktop = useContext(Desktop);
  const art = useArt(cover);
  if (art && art.logo && art.ratio) {
    // Même surface pour tous : un logo large prend de la longueur, un logo carré de la hauteur
    const max = small ? 210 : desktop ? 460 : Math.min(300, window.innerWidth - 90);
    const w = Math.min(max, Math.sqrt((small ? 11000 : desktop ? 56000 : 27000) * art.ratio), (small ? 84 : desktop ? 190 : 138) * art.ratio);
    return <img src={art.logo} alt={name} draggable={false} style={{ display: "block", width: w, height: w / art.ratio, marginTop: 10, objectFit: "contain", objectPosition: "0 100%", filter: `${art.dark ? "brightness(0) invert(1) " : ""}drop-shadow(0 3px 14px rgba(0,0,0,0.5))` }} />;
  }
  return <div style={{ marginTop: 6, fontSize: size, lineHeight: 1.04, fontWeight: 850, letterSpacing: "-0.03em", textShadow: "0 2px 30px rgba(0,0,0,0.4)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", paddingBottom: 6, textWrap: "balance" }}>{name.replace(/-(?=\S)/g, "\u2011").replace(/ (?=[:!?»&])/g, "\u00A0")}</div>;
}

// Une question courte, au milieu de l'écran : l'image du jeu, ce qui se passe, deux réponses de même taille.
// answers : [texte, action, apparence], la réponse conseillée en dernier
function Ask({ T, cover, name, title, text, answers }) {
  const desktop = useContext(Desktop);
  const url = useCover(cover);
  const art = useArt(cover);
  const pic = !!(cover && (art || url));
  const h = 190;
  const fade = "linear-gradient(#000 45%, transparent)";
  return (
    <div className="relative" role="alertdialog" aria-label={title}>
      {pic && (
        <div className="relative flex items-end" style={{ height: h, padding: "0 24px" }}>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", maskImage: fade, WebkitMaskImage: fade }}>
            {art ? (
              <div key={art.url} style={{ position: "absolute", inset: 0, animation: "homeIn 220ms ease", backgroundImage: `url("${art.url}")`, backgroundSize: "cover", backgroundPosition: aim(art, 360, h, 0.5) }} />
            ) : (
              <div style={{ position: "absolute", inset: -50, backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: "50% 25%", filter: "blur(30px) saturate(1.3)", opacity: 0.8 }} />
            )}
          </div>
          <div className="relative flex items-end min-w-0" style={{ gap: 14 }}>
            {!art && <div className="shrink-0" style={{ width: 84, borderRadius: 10, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}><Cover cover={cover} T={T} radius={10} /></div>}
            {name && <div className="min-w-0" style={{ color: "#fff" }}><GameTitle name={name} cover={cover} size={24} small /></div>}
          </div>
        </div>
      )}
      <div className="flex flex-col" style={{ padding: pic ? "18px 24px 24px" : 24 }}>
        <span style={{ fontSize: 20, lineHeight: "26px", fontWeight: 700, fontVariationSettings: ROUND }}>{title}</span>
        <span style={{ marginTop: 4, fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant, whiteSpace: "pre-line", textWrap: "pretty" }}>{text}</span>
        <div className="grid grid-cols-2" style={{ gap: 8, marginTop: 20 }}>
          {answers.map(([label, go, kind], i) => (
            <Btn key={label} T={T} kind={kind} autoFocus={desktop && i === answers.length - 1} onClick={go} style={{ height: desktop ? 40 : 48, borderRadius: 24, padding: "0 8px", fontSize: desktop ? 14 : 15, fontWeight: 650 }}>{label}</Btn>
          ))}
        </div>
      </div>
    </div>
  );
}

// x : { id, name, kicker, cta, onOpen, licence, done, total, onLicence, games }
function HeroText({ x, others = NONE, onChoose, T, children }) {
  const desktop = useContext(Desktop);
  const pill = { height: desktop ? 42 : 50, borderRadius: 25, fontSize: desktop ? 15 : 16, fontWeight: 650 };
  const grow = desktop ? undefined : 1;
  const touch = useRef(null);
  const at = others.findIndex((o) => o.id === x.id);
  const go = (way) => {
    const next = others[(at + way + others.length) % others.length];
    if (next && next.id !== x.id) onChoose(next.id);
  };
  // Les voisins sont prêts avant qu'on y aille
  useEffect(() => {
    [others[at + 1], others[at - 1]].forEach((o) => o && loadArt(o.cover));
  }, [x.id, others.length]);
  return (
    <section
      aria-label="À la une"
      className={`relative ${desktop ? "flex flex-col justify-end" : ""}`}
      onTouchStart={others.length > 1 ? (e) => (touch.current = [e.touches[0].clientX, e.touches[0].clientY]) : undefined}
      onTouchEnd={
        others.length > 1
          ? (e) => {
              if (!touch.current || e.target.closest("[data-picks]")) return;
              const [dx, dy] = [e.changedTouches[0].clientX - touch.current[0], e.changedTouches[0].clientY - touch.current[1]];
              touch.current = null;
              if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
            }
          : undefined
      }
      style={{ touchAction: others.length > 1 ? "pan-y" : undefined, minHeight: desktop ? "clamp(340px, 52vh, 540px)" : undefined, padding: desktop ? "0 0 22px" : "clamp(140px, 24vh, 250px) 20px 10px", color: "#fff", boxSizing: "border-box" }}
    >
      {!desktop && <span aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: "calc(clamp(140px, 24vh, 250px) - 96px)", bottom: -90, background: "linear-gradient(transparent, rgba(0,0,0,0.62) 130px, rgba(0,0,0,0.78) 60%, transparent)", pointerEvents: "none" }} />}
      <div key={x.id} className="relative min-w-0" style={{ maxWidth: 640, animation: `textIn 220ms ${EASE}` }}>
        <div className="truncate" style={{ fontSize: 13, lineHeight: "18px", fontWeight: 650, color: "rgba(255,255,255,0.8)" }}>{x.kicker}</div>
        <GameTitle name={x.name} cover={x.cover} size={desktop ? 56 : 38} />
        {x.total > 0 && (
          <button onClick={x.onLicence} disabled={!x.onLicence} aria-label={`${x.licence || "Avancement"} : ${x.done} sur ${x.total}`} className="flex items-center" style={{ marginTop: 14, gap: 12, width: "100%", maxWidth: 380, fontSize: 13, lineHeight: "18px", fontWeight: 500, color: "rgba(255,255,255,0.85)" }}>
            {x.licence && <span className="truncate shrink-0" style={{ maxWidth: 190 }}>{x.licence}</span>}
            <span className="flex-1 min-w-0"><SegBar games={x.games} T={T} height={5} /></span>
            <span className="shrink-0" style={{ fontVariantNumeric: "tabular-nums" }}>{x.done}/{x.total}</span>
          </button>
        )}
        {(x.cta || x.onOpen) && (
          <div className="flex" style={{ marginTop: 18, gap: 10 }}>
            {x.cta && (
              <button onClick={x.cta.go} className="m3-btn press flex items-center justify-center" style={{ ...pill, gap: 7, padding: desktop ? "0 24px 0 18px" : 0, flex: grow, background: "#fff", color: INK }}>
                <x.cta.Icon size={21} />
                {x.cta.label}
              </button>
            )}
            {x.onOpen && (
              <button onClick={x.onOpen} className="m3-btn press flex items-center justify-center" style={{ ...pill, padding: desktop ? "0 24px" : 0, flex: grow, background: "rgba(255,255,255,0.18)", backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", color: "#fff" }}>
                Voir la fiche
              </button>
            )}
          </div>
        )}
      </div>
      {children}
      {others.length > 1 && <HeroPicks others={others} on={x.id} onChoose={onChoose} T={T} />}
    </section>
  );
}
// L'écran d'accueil d'une console : une vignette par jeu, celle qu'on regarde s'élargit et le fond la suit
function HeroPicks({ others, on, onChoose, T }) {
  const desktop = useContext(Desktop);
  const row = useRef(null);
  useEffect(() => {
    const el = row.current && row.current.querySelector("[aria-pressed=true]");
    if (!el) return;
    const [a, b] = [el.offsetLeft, row.current];
    b.scrollTo({ left: a - b.clientWidth / 2 + PICK_W / 2, behavior: "smooth" });
  }, [on]);
  return (
    <div ref={row} data-picks role="group" aria-label="Tes jeux" className="no-scrollbar relative flex overflow-x-auto" style={{ gap: 11, margin: desktop ? "-6px -24px -22px" : "-10px -20px -22px", padding: desktop ? "34px 24px 36px" : "34px 20px 36px" }}>
      {others.map((o) => (
        <Pick key={o.id} o={o} on={o.id === on} onChoose={onChoose} T={T} size={desktop ? 78 : 72} />
      ))}
    </div>
  );
}
const PICK_W = 138;
function Pick({ o, on, onChoose, T, size }) {
  const url = useCover(o.cover);
  const art = useArt(on ? o.cover : null);
  const tint = useTint(o.cover);
  const pic = on && art ? { backgroundImage: `url("${art.url}")`, backgroundPosition: aim(art, PICK_W, size, 0.5) } : url ? { backgroundImage: `url("${url}")`, backgroundPosition: "50% 18%" } : null;
  return (
    <button onClick={() => onChoose(o.id)} aria-pressed={on} aria-label={o.name} title={o.name} className="pick press shrink-0 relative overflow-hidden" style={{ width: on ? PICK_W : size, height: size, borderRadius: 16, backgroundColor: T.surfaceContainerHigh, backgroundSize: "cover", ...pic, opacity: on ? 1 : 0.82, boxShadow: on ? `0 0 0 2.5px ${T.surface}, 0 0 0 5px #fff, 0 6px 34px 2px ${tint ? tint.bg : "rgba(255,255,255,0.3)"}` : "0 4px 14px rgba(0,0,0,0.35)" }}>
      {!url && <Gamepad2 size={24} color={T.onSurfaceVariant} style={{ margin: "auto" }} />}
    </button>
  );
}
// Des affiches côte à côte. La suite s'affiche quand on s'en approche
function PosterRow({ head, title, mark, list, T, statuses, onOpen, onOrder, query, onEdit, onMenu, onToggleDone, quiet }) {
  const desktop = useContext(Desktop);
  const W = desktop ? 164 : 136;
  const gap = desktop ? 16 : 12;
  const pad = desktop ? 24 : 16;
  const screen = Math.ceil(window.innerWidth / (W + gap)) + 2;
  const [many, setMany] = useState(screen);
  const row = useRow(onOrder, list.length, many);
  const more = (e) => {
    const el = e.currentTarget;
    if (many < list.length && el.scrollLeft + el.clientWidth * 2 > el.scrollWidth) setMany(many + screen);
  };
  const label = head ? head.label : title;
  // Toutes les légendes d'une rangée ont la même hauteur : la page ne bouge pas quand la suite s'affiche
  const textH = !quiet || list.some(({ g }) => g.want || g.format === "Démat") ? 56 : 40;
  return (
    <section aria-label={label}>
      <RowHead T={T} mark={head ? head.mark : mark} label={label} count={list.length} onOpen={onOpen} hint="Tout voir" row={row} />
      <div ref={row.ref} onScroll={more} className="no-scrollbar flex overflow-x-auto" style={{ gap, margin: `0 -${pad}px`, padding: `8px ${pad}px 6px`, "--tile": `${(W * 4) / 3 + 6 + textH}px` }}>
        {list.slice(0, many).map(({ g }) => (
          <div key={g.id} data-order={row.grab ? g.id : undefined} onPointerDown={row.grab ? (e) => row.grab(e, g.id) : undefined} className="shrink-0" style={{ width: W, borderRadius: desktop ? SHAPE.macCard : SHAPE.card }}>
            <CollectionTile g={g} status={statuses.get(g.id) || "todo"} quiet={quiet} textH={textH} T={T} query={query} onEdit={onEdit} onMenu={onMenu} onToggleDone={onToggleDone} />
          </div>
        ))}
      </div>
    </section>
  );
}

// all : la page Avancement, tous les jeux rangés par avancement
function CollectionView({ hero, heroOthers, onHero, all, onAll, onOpenStatus, items, loaded, T, scrolled, query, setQuery, filter, setFilter, status, setStatus, onPick, onEdit, onImport, onSettings, layout, onLayout, statuses, onAdd, onMenu, onToggleDone, onOrder, unsorted, onSort, onSortLater, observe, onObserve, sort, format, setFormat, onFilters, onOrderGames, startY }) {
  const desktop = useContext(Desktop);
  const supports = useSupports();
  const covers = useCoverProgress();
  const columns = useColumns();
  const [sheetOpen, setSheetOpen] = useState(false);
  const dq = useDeferredValue(query);
  const sorted = useMemo(
    () =>
      arrange(items, sort, statuses)
        .map((g) => ({ g, forms: searchForms(g.name), group: consoleGroup(g.console) })),
    [items, supports, sort, sort === "status" && statuses]
  );
  const found = useMemo(() => {
    const q = searchForms(dq);
    return sorted.filter((x) => matchesGame(x.forms, q) && (!format || formatOf(x.g) === format));
  }, [sorted, dq, format]);
  const statusOf = (x) => statuses.get(x.g.id) || "todo";
  const hasBuy = items.some((g) => g.want);
  const buying = hasBuy && filter.includes(BUY);
  // Chaque filtre compte en tenant compte des autres
  const groups = useMemo(() => {
    const count = new Map();
    sorted.forEach((x) => count.set(x.group, 0));
    found.forEach((x) => (!status || statusOf(x) === status) && (!buying || x.g.want) && count.set(x.group, count.get(x.group) + 1));
    return menuFamilies(count, consoleGroup);
  }, [sorted, found, status, statuses, supports, buying]);
  const total = status ? found.filter((x) => statusOf(x) === status).length : found.length; // y compris les consoles cachées
  const active = useMemo(() => filter.filter((x) => (x === BUY ? hasBuy : groups.some(([n]) => n === x))), [filter, hasBuy, groups]);
  const consoles = consolesOf(active);
  const buyCount = found.filter((x) => x.g.want && (!consoles.length || consoles.includes(x.group)) && (!status || statusOf(x) === status)).length;
  const inGroup = active.length ? found.filter((x) => inFilter(x.g, active)) : found;
  const where = [buying && BUY, consoles[0]].filter(Boolean).join(" · ");
  // Un jeu qu'on vient de cocher reste un instant à l'écran, le temps d'appuyer encore
  const overview = all && !status;
  const [held, setHeld] = useState(null); // { id, was } : son avancement d'avant
  const holdTimer = useRef(0);
  useEffect(() => () => clearTimeout(holdTimer.current), []);
  useEffect(() => setHeld(null), [status, filter, format, all]);
  const toggleRef = useRef(null);
  toggleRef.current = (g) => {
    clearTimeout(holdTimer.current);
    if (status || overview) {
      const was = statuses.get(g.id) || "todo";
      setHeld((h) => (h && h.id === g.id ? h : { id: g.id, was }));
      holdTimer.current = setTimeout(() => setHeld(null), 1800);
    }
    onToggleDone(g);
  };
  const toggle = useMemo(() => (g) => toggleRef.current(g), []);
  const matching = status ? inGroup.filter((x) => statusOf(x) === status) : inGroup;
  const shown = held && status ? inGroup.filter((x) => statusOf(x) === status || x.g.id === held.id) : matching;
  const parts = useMemo(() => {
    if (!overview) return null;
    const placed = (x) => (held && held.id === x.g.id ? held.was : statusOf(x));
    return STATUS_ORDER.map((st) => [st, shown.filter((x) => placed(x) === st).map((x) => ({ ...x, group: st }))]).filter(([, list]) => list.length);
  }, [overview, shown, held, statuses]);
  const heads = overview ? Object.fromEntries(STATUSES.map((st) => [st, { label: STATUS_LABEL[st], mark: <StatusMark status={st} T={T} size={desktop ? 18 : 20} /> }])) : null;
  const rowed = layout === "grid" ? tilesUpTo(desktop, columns) : (y) => Math.ceil(y / (desktop ? 46 : 72)) + 1;
  const flat = layout === "list" || !!(dq.trim() || active.length || status || format);
  const many = useGradual(!flat || layout === "shelf" ? 0 : shown.length, `${layout} ${all} ${active} ${status} ${format} ${sort}`, rowed, desktop ? 24 : 15, startY);
  const statusCounts = STATUSES.map((st) => [st, found.filter((x) => statusOf(x) === st).length]);
  const pickStatus = (st) => setStatus(st === status ? null : st);
  const scope = [where, format, status && STATUS_LABEL[status]].filter(Boolean).join(" · ");
  const lettered = sort === "az" || sort === "za";
  const pills = [[null, "Tous", total], ...(hasBuy ? [[BUY, BUY, buyCount, filterColor(BUY)]] : []), ...groups.map(([name, n]) => [name, name, n, filterColor(name)])];
  const finished = inGroup.filter((x) => statusOf(x) === "done").length;
  const showcase = !!hero && !dq.trim();
  // Sans filtre, les affiches sont rangées : ce qui est en cours, puis une rangée par console. Avec un filtre, elles sont toutes là d'un coup
  const rows = useMemo(() => {
    if (layout !== "grid" || dq.trim()) return null;
    if (overview) return parts.map(([st, list]) => ({ key: st, head: heads[st], list, onOpen: () => onOpenStatus(st) }));
    if (all || active.length || status || format) return null;
    const by = new Map(groups.map(([name]) => [name, []]));
    shown.forEach((x) => (by.has(x.group) ? by.get(x.group).push(x) : by.set(x.group, [x])));
    return [
      ...[...by].filter(([, list]) => list.length).map(([name, list]) => ({ key: name || "?", title: name || "Sans console", mark: name && <ConsoleBar name={name} />, quiet: true, list, onOpen: name ? () => setFilter([name]) : undefined })),
    ];
  }, [layout, dq, overview, parts, all, active, status, format, groups, shown, statuses]);
  const listProps = { layout, columns, lettered, statuses, T, query: dq, onEdit, onMenu, onToggleDone: toggle, onOrder: onOrderGames };
  const count = (n) => `${n} ${n > 1 ? "jeux" : "jeu"}`;
  let before = 0; // jeux déjà affichés dans les parties d'avant
  return (
    <div>
      <ScreenHeader
        T={T}
        title={all ? "Avancement" : "Collection"}
        sub={items.length > 0 ? (overview && !dq.trim() ? `${scope ? `${scope} · ` : ""}${finished} sur ${inGroup.length} terminés` : scope || dq.trim() ? `${scope ? `${scope} · ` : ""}${count(matching.length)}` : `${count(items.length)}${covers ? ` · ${covers.hd ? "affiches HD" : "jaquettes"} ${covers.done}/${covers.total}` : ""}`) : null}
        scrolled={scrolled}
        query={query}
        setQuery={setQuery}
        placeholder="Est-ce que je l'ai ?"
        searchLabel="Rechercher dans la collection"
        wide
        hero={showcase && !desktop ? <HeroText x={hero} others={heroOthers} onChoose={onHero} T={T} /> : null}
        onAdd={onAdd}
        addLabel="Ajouter"
        actions={
          <>
            {desktop && (
              <IconBtn onClick={onImport} label="Importer des fichiers" T={T}>
                <Upload size={24} />
              </IconBtn>
            )}
            {desktop && items.length > 0 && <ObserveBtn on={observe} onClick={onObserve} T={T} />}
            {items.length > 1 && (
              <IconBtn onClick={onFilters} label="Trier et filtrer" T={T}>
                <SlidersHorizontal size={24} color={sort !== "az" || format ? T.primary : undefined} />
              </IconBtn>
            )}
            {items.length > 0 && <LayoutPick T={T} value={layout} onPick={onLayout} />}
            {!desktop && (
              <IconBtn onClick={onSettings} label="Paramètres" T={T}>
                <Settings size={24} />
              </IconBtn>
            )}
          </>
        }
      >
        {items.length > 0 && !desktop && (
          <div className="no-scrollbar overflow-x-auto flex" style={{ padding: "0 16px 12px", gap: 8 }}>
            <button onClick={() => setSheetOpen(!sheetOpen)} aria-expanded={sheetOpen} className="m3-btn morph shrink-0 flex items-center" style={{ ...BUTTON(false), gap: 6, padding: "0 10px 0 12px", background: status ? T.onSurface : T.surfaceContainer, color: status ? INK : T.onSurface }}>
              <ProgressPie size={18} />
              {status ? STATUS_LABEL[status] : "Avancement"}
              <Chevron open={sheetOpen} size={18} />
            </button>
            <ButtonGroup T={T} value={active} onPick={(v) => setFilter(v === null ? [] : flipIn(active, v))} options={pills} movable={groups.map(([name]) => name).filter((name) => !choicesFor(name))} onOrder={onOrder} />
          </div>
        )}
      </ScreenHeader>
      {!desktop && items.length > 0 && (
        <>
          <Collapse open={sheetOpen} ms={FOLD_MS}>
            <StatusTiles T={T} counts={statusCounts} value={status} onPick={pickStatus} onRandom={onPick} />
            <div className="flex" style={{ gap: 6, padding: "0 16px 14px" }}>
              <button onClick={onAll} aria-pressed={overview} className="m3-btn flex-1 flex items-center justify-center" style={{ ...BUTTON(false), background: overview ? T.onSurface : T.surfaceContainer, color: overview ? INK : T.onSurface }}>Tout voir</button>
              <button onClick={onObserve} aria-pressed={observe} className="m3-btn flex-1 flex items-center justify-center" style={{ ...BUTTON(false), gap: 8, background: observe ? T.onSurface : T.surfaceContainer, color: observe ? INK : T.onSurface }}><Eye size={19} />Observation</button>
            </div>
          </Collapse>
        </>
      )}

      {/* Filtre « Terminé » : les assombrir tous ne dirait plus rien */}
      <main data-observe={observe ? "" : undefined} data-bright={observe || overview || status === "done" ? "" : undefined} className={`mx-auto w-full ${desktop ? "" : "max-w-5xl"}`} style={{ padding: desktop ? "12px 24px 40px" : `4px 16px calc(${NAV_H + 48}px + env(safe-area-inset-bottom)) ${layout === "list" ? 8 : 16}px`, willChange: desktop ? undefined : "transform" /* plier un filtre déplace les jeux sans les redessiner */ }}>
        {loaded && items.length === 0 && (
          <div className="flex flex-col items-center text-center gap-3 px-6" style={{ paddingTop: 72 }}>
            <Library size={48} color={T.primary} />
            <span style={{ fontSize: 18, fontWeight: 600 }}>Aucun jeu dans ta collection</span>
            <span style={{ fontSize: 14, color: T.onSurfaceVariant, lineHeight: "20px" }}>{desktop ? "Ajoute tes jeux, ou dépose ici une sauvegarde de Rota." : "Ajoute tes jeux avec le bouton +, ou importe un fichier."}</span>
            <Btn T={T} kind="primary" onClick={onImport} style={desktop ? { marginTop: 4 } : { ...WIDE(false), marginTop: 8 }}>
              Importer un fichier
            </Btn>
          </div>
        )}
        {desktop && showcase && <HeroText x={hero} others={heroOthers} onChoose={onHero} T={T} />}
        {desktop && items.length > 0 && (
          <PillRow T={T} chips={[status && [STATUS_LABEL[status], <StatusMark key="m" status={status} T={T} size={16} />, () => setStatus(null)], format && [format, null, () => setFormat(null)]]}>
            <ButtonGroup T={T} value={active} onPick={(v) => setFilter(v === null ? [] : flipIn(active, v))} options={pills} />
          </PillRow>
        )}
        {!desktop && format && (
          <button onClick={() => setFormat(null)} aria-label={`Enlever le filtre ${format}`} className="m3-btn flex items-center" style={{ ...BUTTON(false), gap: 6, padding: "0 12px 0 16px", marginBottom: 12, background: T.onSurface, color: INK }}>
            {format}
            <X size={18} />
          </button>
        )}
        {unsorted.length > 0 && !dq.trim() && (
          <div className="flex items-center gap-3" style={{ marginBottom: desktop ? 16 : 14, borderRadius: desktop ? SHAPE.macCard : SHAPE.card, background: T.surfaceContainer, padding: desktop ? "6px 6px 6px 14px" : "10px 6px 10px 18px" }}>
            <Gamepad2 size={20} color={T.primary} className="shrink-0" />
            <div className="flex flex-col flex-1 min-w-0">
              <span style={{ fontSize: desktop ? 13 : 14, fontWeight: 600 }}>{unsorted.length} {unsorted.length > 1 ? "jeux" : "jeu"} à ranger</span>
              <span style={{ fontSize: 12, lineHeight: "16px", color: T.onSurfaceVariant }}>{[...new Set(unsorted.map((g) => choicesFor(g.console).join(" ou ")))].join(", ")} ?</span>
            </div>
            <button onClick={onSort} className="m3-btn shrink-0 px-3" style={{ ...BUTTON(desktop), color: T.primary }}>
              Ranger
            </button>
            {onSortLater && (
              <button onClick={onSortLater} aria-label="Plus tard" title={desktop ? "Plus tard" : undefined} className="m3-btn shrink-0 flex items-center justify-center" style={{ ...ICON_BUTTON(desktop), color: T.onSurfaceVariant }}>
                <X size={18} />
              </button>
            )}
          </div>
        )}
        {items.length > 0 && shown.length === 0 && inGroup.length > 0 && (
          <div className="flex flex-col items-center text-center" style={{ gap: 14, padding: "40px 16px", fontSize: 14, color: T.onSurfaceVariant }}>
            {dq.trim() ? `Tu l'as, mais pas dans « ${STATUS_LABEL[status]} ».` : { todo: "Plus rien à faire ici.", playing: "Aucun jeu en cours.", paused: "Aucun jeu en pause.", done: "Aucun jeu terminé pour l'instant.", dropped: "Aucun jeu abandonné." }[status]}
            <Btn T={T} kind="tonal" onClick={() => setStatus(null)}>{dq.trim() ? "Le voir" : "Voir tous les jeux"}</Btn>
          </div>
        )}
        {items.length > 0 && inGroup.length === 0 && (
          <p className="text-center" style={{ fontSize: 14, color: T.onSurfaceVariant, padding: "40px 16px" }}>
            {buying ? (dq.trim() || consoles.length ? "Pas dans tes jeux à acheter." : "Rien à acheter pour l'instant.") : active.length && !dq.trim() ? `Aucun jeu ${where} pour l'instant. ${desktop ? `${CMD}N pour en ajouter.` : "Appuie sur + pour en ajouter."}` : <>Tu ne l'as pas{active.length ? ` sur ${where}` : ""}. {desktop ? `${CMD}N pour l'ajouter.` : "Appuie sur + pour l'ajouter."}</>}
          </p>
        )}
        {overview && shown.length > 0 && (
          <div style={{ margin: desktop ? "0 0 14px" : "2px 0 14px" }}>
            <SegBar games={inGroup.map((x) => ({ status: statusOf(x) }))} T={T} height={desktop ? 6 : 8} />
          </div>
        )}
        {rows ? (
          <div className="flex flex-col" style={{ gap: desktop ? 26 : 20, marginTop: 4 }}>
            {rows.map(({ key, ...r }) => (
              <PosterRow key={key} {...r} T={T} statuses={statuses} query={dq} onEdit={onEdit} onMenu={onMenu} onToggleDone={toggle} onOrder={dq.trim() ? undefined : onOrderGames} />
            ))}
          </div>
        ) : layout === "shelf" ? (
          <Shelves list={overview ? parts.flatMap(([, list]) => list) : shown} groups={overview ? parts : groups} heads={heads} wantsLast={sort === "az"} single={consoles.length === 1} T={T} statuses={statuses} onEdit={onEdit} onMenu={onMenu} onToggleDone={toggle} onOrder={dq.trim() ? undefined : onOrderGames} onOpen={overview ? onOpenStatus : (name) => setFilter([...(buying ? [BUY] : []), name])} scope={`${all} ${active} ${status} ${format} ${sort}`} startY={startY} />
        ) : overview ? (
          <div className="flex flex-col" style={{ gap: desktop ? 24 : 20 }}>
            {parts.map(([st, list]) => {
              const left = many - before;
              before += list.length;
              return left > 0 ? (
                <section key={st} aria-label={STATUS_LABEL[st]}>
                  <RowHead T={T} mark={heads[st].mark} label={STATUS_LABEL[st]} count={list.length} onOpen={() => onOpenStatus(st)} hint="Ne voir que ceux-là" row={STILL} />
                  <GameList {...listProps} shown={list} many={left} />
                </section>
              ) : null;
            })}
          </div>
        ) : (
          <GameList {...listProps} shown={shown} many={many} />
        )}
      </main>
    </div>
  );
}

// Palette de 21 couleurs, trois rangées de sept : la même pour l'app et pour les supports
function ColorGrid({ T, label, colors, value, onPick }) {
  const desktop = useContext(Desktop);
  const dot = desktop ? 28 : 40;
  return (
    <div role="radiogroup" aria-label={label} className="grid" style={{ gridTemplateColumns: `repeat(7, ${desktop ? `${dot}px` : "1fr"})`, gap: 8, justifyItems: "center", justifyContent: desktop ? "start" : undefined }}>
      {colors.map(([key, color, name]) => {
        const picked = key === value;
        return (
          <button
            key={key}
            role="radio"
            aria-checked={picked}
            aria-label={name}
            title={desktop && !name.includes("#") ? name : undefined}
            onClick={() => {
              buzz("light");
              onPick(key);
            }}
            className="m3-btn flex items-center justify-center"
            style={{ width: "100%", maxWidth: dot, aspectRatio: "1", borderRadius: dot / 2, background: color, boxShadow: picked ? `0 0 0 2px ${desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh}, 0 0 0 4px ${T.onSurface}` : "none" }}
          />
        );
      })}
    </div>
  );
}

// Sur ordinateur, le sélecteur du système donne accès à toutes les couleurs
function OtherColor({ T, label, value, onPick }) {
  return (
    <label className="m3-btn flex items-center" style={{ position: "relative", gap: 8, ...BUTTON(true), padding: "0 12px", background: T.surfaceContainerHigh, color: T.onSurface }}>
      <Palette size={16} />
      Autre couleur…
      <input type="color" value={value} onChange={(e) => onPick(e.target.value)} aria-label={label} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "inherit" }} />
    </label>
  );
}

// Couleur de l'app. wallpaper : le téléphone fournit les couleurs de son fond d'écran
function AccentSheet({ T, value, wallpaper, dynamic, onWallpaper, onPick, onClose }) {
  const desktop = useContext(Desktop);
  const now = accentOf(value);
  const card = { background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, overflow: "hidden" };
  return (
    <div className="flex flex-col px-6 pt-2" style={{ gap: desktop ? 12 : 14 }}>
      <SheetTitle style={{ marginBottom: 0 }}>Couleur de l'app</SheetTitle>
      <div className="flex flex-col" style={{ gap: desktop ? 1 : 2 }}>
        {wallpaper && (
          <button onClick={onWallpaper} role="switch" aria-checked={dynamic} aria-label="Couleurs du fond d'écran" className="m3-btn w-full flex items-center text-left" style={{ ...card, minHeight: 64, gap: 12, padding: "8px 16px", borderRadius: groupShape(desktop, true, false) }}>
            <span className="flex-1 min-w-0 flex flex-col">
              <span style={{ fontSize: 16, lineHeight: "22px" }}>Couleurs du fond d'écran</span>
              <span style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant }}>Comme les applis Google</span>
            </span>
            <Switch on={dynamic} T={T} />
          </button>
        )}
        <div className="flex flex-col" style={{ ...card, gap: 12, padding: desktop ? "12px 12px 14px" : "14px 16px 18px", borderRadius: groupShape(desktop, !wallpaper, true) }}>
          <div className="flex items-center" style={{ gap: 10, minHeight: 24 }}>
            <Tag T={T} look={{ bg: T.primary, fg: T.onPrimary }} aria-live="polite">{dynamic ? "Fond d'écran" : now.label}</Tag>
            <span className="flex-1 text-right" style={{ fontSize: desktop ? 12 : 13, color: T.onSurfaceVariant }}>Les licences gardent la leur</span>
          </div>
          <ColorGrid T={T} label="Couleur de l'app" colors={ACCENTS.map((a) => [a.key, a.primary, a.label])} value={dynamic ? null : value} onPick={onPick} />
          {desktop && (
            <div className="flex items-center" style={{ minHeight: 30 }}>
              <OtherColor T={T} label="Autre couleur pour l'app" value={(value.startsWith("#") ? value : now.primary).toLowerCase()} onPick={onPick} />
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 pt-1">
        <Btn T={T} onClick={() => onPick(START_ACCENT)} >Couleur de départ</Btn>
        <span className="flex-1" />
        <Btn T={T} kind="primary" onClick={onClose}>Terminé</Btn>
      </div>
    </div>
  );
}

// Liste des supports. Appuyer sur l'un d'eux ouvre sa palette
function SupportsSheet({ T, start, onMenu, collection, franchises, onSave, onClose }) {
  const desktop = useContext(Desktop);
  const supports = useSupports();
  const [open, setOpen] = useState(start);
  const [name, setName] = useState("");
  const listRef = useRef(null);
  // Nombre de jeux par support, « PS4/PS5 » comptant pour les deux
  const used = useMemo(() => {
    const m = new Map();
    const count = (text) => new Set([text, ...String(text || "").split("/")].map((x) => String(x || "").trim().toLowerCase()).filter(Boolean)).forEach((x) => m.set(x, (m.get(x) || 0) + 1));
    collection.forEach((g) => count(g.console));
    franchises.forEach((f) => f.games.forEach((g) => count(g.platform)));
    return m;
  }, [collection, franchises]);
  const families = useMemo(() => {
    const m = new Map();
    collection.forEach((g) => m.set(consoleGroup(g.console), (m.get(consoleGroup(g.console)) || 0) + 1));
    return m;
  }, [collection, supports]);
  const together = (x) => categoryMembers(x.id).filter((y) => y.id !== x.id).map((y) => y.name);
  const place = (id, to) => onSave(withMoved(id, to, consoleGroup));
  const drag = useReorder({ buzz, lift: () => ({ background: desktop ? T.outlineVariant : T.surfaceContainerHighest, borderRadius: `${desktop ? SHAPE.mac : SHAPE.card}px` }), onDrop: place });
  const add = () => {
    const v = name.trim();
    if (!v) return;
    if (!findSupport(v)) onSave(withSupport(v));
    setOpen(v.toLowerCase());
    setName("");
  };
  useEffect(() => {
    const el = open && listRef.current && listRef.current.querySelector(`[data-support="${CSS.escape(open)}"]`);
    if (el) setTimeout(() => el.scrollIntoView({ block: "nearest", behavior: "smooth" }), 260);
  }, [open]);
  return (
    <div className="flex flex-col px-6 pt-2" style={{ gap: desktop ? 12 : 14 }}>
      <SheetTitle style={{ marginBottom: 0 }}>Supports et couleurs</SheetTitle>
      <div className="field flex items-center gap-1 min-w-0" style={{ ...FIELD(desktop), padding: desktop ? "0 4px 0 10px" : "0 8px 0 20px", background: T.surfaceContainerHighest }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Ajouter (Wii, PS2, PS Vita…)"
          aria-label="Nouveau support"
          maxLength={24}
          className="flex-1 min-w-0 bg-transparent outline-none"
          style={{ color: T.onSurface, fontSize: desktop ? 13 : 16 }}
        />
        <button
          onClick={add}
          disabled={!name.trim()}
          aria-label="Ajouter le support"
          className="m3-btn shrink-0 flex items-center justify-center"
          style={{ ...IN_FIELD(desktop), width: desktop ? 26 : 40, background: T.primary, color: T.onPrimary, opacity: name.trim() ? 1 : 0.4 }}
        >
          <Plus size={desktop ? 18 : 24} />
        </button>
      </div>
      <div className="flex items-end" style={{ gap: 12, padding: desktop ? "0 40px 0 10px" : "0 48px 0 14px", marginBottom: desktop ? -6 : -8, fontSize: desktop ? 12 : 13, lineHeight: "18px", color: T.onSurfaceVariant }}>
        <span className="flex-1">Glisse pour changer l'ordre</span>
        <span>{desktop ? "Dans le menu" : "Dans les filtres"}</span>
      </div>
      <div ref={(el) => (listRef.current = drag.ref.current = el)} className="flex flex-col" style={{ gap: desktop ? 1 : 2 }}>
        {supports.map((x, i) => {
          const on = open === x.id;
          const n = used.get(x.id) || 0;
          const color = consoleColor(x.name);
          const family = consoleGroup(x.name);
          const visible = inMenu(family, families.get(family) || 0, consoleGroup);
          return (
            <div key={x.id} data-support={x.id} data-order={x.id} style={{ background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, borderRadius: groupShape(desktop, i === 0, i === supports.length - 1), overflow: "hidden" }}>
              <div className="flex items-center" onPointerDown={(e) => drag.onDown(e, x.id)} style={{ minHeight: desktop ? 40 : 56 }}>
                <button
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    drag.onDown(e, x.id, true);
                  }}
                  onKeyDown={(e) => {
                    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
                    if (!step) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const el = e.currentTarget;
                    if (supports[i + step]) place(x.id, i + step);
                    requestAnimationFrame(() => el.focus());
                  }}
                  aria-label={`Déplacer ${x.name}`}
                  title={desktop ? "Glisser pour déplacer" : undefined}
                  className="shrink-0 flex items-center justify-center"
                  style={{ width: desktop ? 34 : 46, height: desktop ? 40 : 56, color: T.onSurfaceVariant, touchAction: "none", cursor: desktop ? "grab" : undefined }}
                >
                  <DragHandle size={desktop ? 18 : 22} />
                </button>
                <button onClick={() => setOpen(on ? null : x.id)} aria-expanded={on} aria-label={`${x.name}, changer la couleur`} className="m3-btn flex-1 min-w-0 flex items-center text-left" style={{ minHeight: desktop ? 40 : 56, gap: 10, padding: "0 12px 0 0", borderRadius: 0 }}>
                  <Tag T={T} look={color}>{x.name}</Tag>
                  <span className="flex-1 min-w-0 truncate text-right" style={{ fontSize: desktop ? 12 : 13, color: T.onSurfaceVariant }}>{[together(x).length > 0 && `avec ${together(x).join(", ")}`, n > 0 && `${n} ${n > 1 ? "jeux" : "jeu"}`].filter(Boolean).join(" · ")}</span>
                </button>
                <button onClick={() => onMenu(family, !visible)} role="switch" aria-checked={visible} aria-label={`Montrer ${family} ${desktop ? "dans le menu" : "dans les filtres"}`} title={desktop && family !== x.name ? `Règle aussi ${supports.filter((y) => y.id !== x.id && consoleGroup(y.name) === family).map((y) => y.name).join(", ")}` : undefined} className="shrink-0 flex items-center" style={{ height: desktop ? 40 : 56 }}>
                  <Switch on={visible} T={T} />
                </button>
                <button onClick={() => setOpen(on ? null : x.id)} tabIndex={-1} aria-hidden="true" className="shrink-0 flex items-center justify-center" style={{ width: desktop ? 40 : 48, height: desktop ? 40 : 56, color: T.onSurfaceVariant }}>
                  <ChevronRight size={20} style={{ transform: on ? "rotate(90deg)" : "none", transition: `transform 240ms ${EASE}` }} />
                </button>
              </div>
              <Collapse open={on} ms={240}>
                <div className="flex flex-col" style={{ gap: 12, padding: desktop ? "6px 12px 14px" : "6px 16px 18px" }}>
                  <ColorGrid T={T} label={`Couleur de ${x.name}`} colors={PALETTE.map((c) => [c, c, `Couleur ${c}`])} value={PALETTE.find((c) => c.toLowerCase() === x.color.toLowerCase())} onPick={(c) => onSave(withColor(x.id, c))} />
                  {supports.length > 1 && (
                    <div className="flex flex-col" style={{ gap: 8 }}>
                      <span style={{ fontSize: desktop ? 12 : 13, lineHeight: "18px", color: T.onSurfaceVariant }}>Assembler {x.name} avec</span>
                      <PlatformChips T={T} value={together(x)} presets={supports.filter((y) => y.id !== x.id).map((y) => y.name)} onPick={(v) => onSave(withTogether(x.id, v))} rest={desktop ? T.surfaceContainerHigh : T.surfaceContainerHighest} />
                    </div>
                  )}
                  {(desktop || n === 0) && <div className="flex items-center" style={{ gap: 8, minHeight: desktop ? 30 : 40 }}>
                    {desktop && (
                      <OtherColor T={T} label={`Autre couleur pour ${x.name}`} value={x.color} onPick={(c) => onSave(withColor(x.id, c))} />
                    )}
                    <span className="flex-1" />
                    {n === 0 && (
                      <Btn T={T} kind="danger" onClick={() => onSave(withoutSupport(x.id))} style={desktop ? { background: T.surfaceContainerHigh } : undefined}>
                        Retirer
                      </Btn>
                    )}
                  </div>}
                </div>
              </Collapse>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-2 pt-1">
        <Btn T={T} onClick={() => onSave(withStartColors())} >Couleurs de départ</Btn>
        <span className="flex-1" />
        <Btn T={T} kind="primary" onClick={onClose}>Terminé</Btn>
      </div>
    </div>
  );
}

const NONE = [];
const NO_LINKS = new Map();

const monthOf = (e) => (e.day ? new Date(e.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "");

// Un jeu du journal : même jaquette que dans Collection, avec son numéro. Dans une liste, il a aussi sa coche
// picked : vrai ou faux quand on sélectionne des jeux, sinon rien
const JournalTile = memo(function JournalTile({ e, n, showYear, status, T, query, onEdit, onMenu, onToggle, grab, picked }) {
  const desktop = useContext(Desktop);
  useSupports();
  const info = [monthOf(e), showYear && yearOf(e)].filter(Boolean).join(" ");
  return (
    <div data-entry={e.id} data-order={grab ? e.id : undefined} onPointerDown={grab ? (ev) => grab(ev, e.id) : undefined} data-flip="scale" className="tile relative min-w-0" style={{ borderRadius: desktop ? SHAPE.macCard : SHAPE.card, ...(grab || picked !== undefined ? {} : { contentVisibility: "auto", containIntrinsicSize: "auto var(--tile, 210px)" }) }}>
      <button onClick={() => onEdit(e)} aria-pressed={picked} onContextMenu={(ev) => (desktop ? onMenu(ev, e) : ev.preventDefault())} className="w-full min-w-0 flex flex-col text-left" style={{ gap: 6, color: T.onSurface }}>
        <span className="relative block w-full">
          <Cover cover={e.cover} T={T} radius={desktop ? SHAPE.macCard : SHAPE.card} dim={status === "done"} />
          <span className="flex items-center justify-center" style={{ position: "absolute", left: 8, top: 8, minWidth: 24, height: 24, padding: "0 6px", boxSizing: "border-box", borderRadius: 12, background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{n}</span>
          {picked !== undefined && (
            <span aria-hidden="true" className="flex items-end justify-end" style={{ position: "absolute", inset: 0, padding: 8, borderRadius: desktop ? SHAPE.macCard : SHAPE.card, background: picked ? "rgba(0,0,0,0.35)" : "transparent", boxShadow: picked ? `inset 0 0 0 3px ${T.primary}` : "none", transition: "background-color 120ms ease, box-shadow 120ms ease" }}>
              <span className="flex items-center justify-center" style={{ width: 26, height: 26, boxSizing: "border-box", borderRadius: 13, background: picked ? T.primary : "rgba(0,0,0,0.35)", color: T.onPrimary, border: picked ? "none" : "2px solid rgba(255,255,255,0.85)" }}>{picked && <Check size={18} />}</span>
            </span>
          )}
        </span>
        <span className={`flex flex-col min-w-0 ${status === "done" ? "done-name" : ""}`} style={{ padding: "2px 1px 0", minHeight: 40 }}>
          <span style={{ fontSize: 13.5, lineHeight: "18px", fontWeight: 550, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", overflowWrap: "anywhere" }}>
            {highlightMatch(e.name, query, { bg: T.primaryContainer, fg: T.onPrimaryContainer })}
          </span>
          <Caption T={T} console={e.console}>{[e.console, e.want ? "À acheter" : null, info].filter(Boolean).join(" · ")}</Caption>
        </span>
      </button>
      {status && picked === undefined && (
        <span className="flex items-end justify-end" style={{ position: "absolute", left: 0, right: 0, top: 0, aspectRatio: "3 / 4", pointerEvents: "none" }}>
          <DoneCheck g={e} status={status} onToggle={onToggle} T={T} inset={8} />
        </span>
      )}
    </div>
  );
});

// En bas de l'écran pendant une sélection : combien, tout prendre, retirer. Elle recouvre la barre des onglets
function SelectBar({ T, n, all, what, onAll, onRemove, onClose, left }) {
  const desktop = useContext(Desktop);
  const text = { ...BUTTON(desktop), height: desktop ? 36 : 48, borderRadius: 24, padding: desktop ? "0 14px" : "0 12px", fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" };
  return createPortal(
    <div className={`rota-root ${desktop ? "desk" : ""}`} style={{ position: "fixed", left, right: 0, bottom: 0, zIndex: 45, display: "flex", justifyContent: "center", padding: `0 16px calc(${desktop ? 20 : 12}px + env(safe-area-inset-bottom))`, pointerEvents: "none", fontFamily: FONT, color: T.onSurface }}>
      <div role="toolbar" aria-label="Sélection" className="flex items-center" style={{ width: "100%", maxWidth: 460, height: desktop ? 52 : NAV_H, padding: 8, gap: 4, boxSizing: "border-box", borderRadius: 32, pointerEvents: "auto", background: T.surfaceContainerHighest, boxShadow: "0 0 0 1px rgba(255,255,255,0.08), 0 10px 34px rgba(0,0,0,0.6)", animation: `snackIn 180ms ${EASE}` }}>
        <button onClick={onClose} aria-label="Terminer la sélection" title={desktop ? "Terminer (Échap)" : undefined} className="m3-btn shrink-0 flex items-center justify-center" style={{ width: text.height, height: text.height, borderRadius: 24, color: T.onSurfaceVariant }}><X size={22} /></button>
        <span aria-live="polite" className="flex-1 min-w-0 truncate" style={{ fontSize: 15, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{n ? `${n} ${n > 1 ? "jeux" : "jeu"}` : "Choisis des jeux"}</span>
        <button onClick={onAll} className="m3-btn shrink-0" style={{ ...text, color: T.onSurface }}>{all ? "Aucun" : "Tous"}</button>
        <button onClick={onRemove} disabled={!n} aria-label={what} className="m3-btn press shrink-0 flex items-center" style={{ ...text, gap: 6, background: n ? T.danger : "rgba(255,255,255,0.1)", color: n ? INK : T.onSurfaceVariant, opacity: n ? 1 : 0.6 }}>Retirer</button>
      </div>
    </div>,
    document.body
  );
}

// Tris du Journal. « date » : l'ordre des jeux finis dans une année, l'ordre choisi à la main dans une liste
const JOURNAL_SORTS = [
  ["date", "Mon ordre"],
  ["az", "De A à Z"],
  ["za", "De Z à A"],
  ["console", "Par console"],
  ["status", "Avancement"],
];

// Le journal : une page par année (les jeux finis, tout seuls), et les listes créées à la main.
// look : { layout, sort, filter, format, status } et leurs réglages, les mêmes que dans Collection
function JournalView({ hero, heroOthers, onHero, selected, setSelected, onRemoveMany, left, entries, lists, statusOf, itemOf, stamp, look, loaded, T, scrolled, query, setQuery, pick, setPick, onEdit, onMenu, onListMenu, onToggle, onOrder, onOrderYear, oldest, onOrderLists, onNewList, onEditList, onAdd, onSettings, startY, onWall }) {
  const desktop = useContext(Desktop);
  const supports = useSupports();
  const columns = useColumns();
  const { filter, format, status } = look;
  const headRef = useRef(null);
  const layout = selected ? "grid" : look.layout; // pour choisir des jeux, il faut voir leurs affiches
  const thisYear = new Date().getFullYear();
  const dq = useDeferredValue(query);
  const searching = !!dq.trim();
  const list = !searching && lists.find((l) => l.id === pick);
  const listId = list ? list.id : undefined;
  const shownYear = typeof pick === "number" ? pick : thisYear;
  const page = list ? list.id : searching ? "?" : shownYear;
  const sort = !list && look.sort === "status" ? "date" : look.sort;
  const rank = useMemo(() => {
    const count = new Map();
    return new Map(entries.map((e) => [e.id, count.set(yearOf(e), (count.get(yearOf(e)) || 0) + 1).get(yearOf(e))]));
  }, [entries]);
  const years = [...new Set([thisYear, ...entries.map(yearOf)])].sort((a, b) => b - a);
  const inYear = (y) => entries.filter((e) => yearOf(e) === y);
  // Les jeux de la page, avec ce que Collection sait d'eux : jaquette, format, à acheter
  const raw = useMemo(() => {
    if (list) return list.items;
    const q = searchForms(dq);
    const found = searching ? entries.filter((e) => matchesGame(searchForms(e.name), q)) : inYear(shownYear);
    return oldest ? found : found.reverse();
  }, [entries, lists, page, dq, oldest]);
  const all = useMemo(() => raw.map((e) => itemOf(e)), [raw, stamp, supports]);
  const statuses = useMemo(() => (list ? new Map(all.map((e) => [e.id, statusOf(e)])) : null), [all, stamp]);
  const ranks = useMemo(() => (list ? new Map(list.items.map((e, i) => [e.id, i + 1])) : rank), [page, raw, rank]);
  const kept = all.filter((e) => (!format || formatOf(e) === format) && (!list || !status || statuses.get(e.id) === status));
  const hasBuy = all.some((e) => e.want);
  const groupsAll = menuFamilies(new Map([...new Set(all.map((e) => consoleGroup(e.console)))].map((name) => [name, 0])), consoleGroup).map(([name]) => name).filter((name) => all.some((e) => consoleGroup(e.console) === name));
  const active = filter.filter((x) => (x === BUY ? hasBuy : groupsAll.includes(x)));
  const buying = active.includes(BUY);
  const consoles = consolesOf(active);
  const groups = groupsAll.map((name) => [name, kept.filter((e) => consoleGroup(e.console) === name && (!buying || e.want)).length]);
  const pills = [[null, "Tous", kept.length], ...(hasBuy ? [[BUY, BUY, kept.filter((e) => e.want && (!consoles.length || consoles.includes(consoleGroup(e.console)))).length, filterColor(BUY)]] : []), ...groups.map(([name, n]) => [name, name, n, filterColor(name)])];
  const filtering = active.length > 0 || !!format || !!(list && status);
  const within = active.length ? kept.filter((e) => inFilter(e, active)) : kept;
  const shown = sort === "date" ? within : arrange(within, sort, statuses || NO_LINKS);
  const scope = `${page} ${oldest} ${layout} ${active} ${format} ${status} ${sort}`;
  const rowed = layout === "grid" ? tilesUpTo(desktop, columns) : (y) => Math.ceil(y / (desktop ? 46 : 72)) + 1;
  const many = useGradual(layout === "shelf" ? 0 : shown.length, scope, rowed, desktop ? 24 : 15, startY);
  const finished = list ? shown.filter((x) => statuses.get(x.id) === "done").length : 0;
  const drag = useReorder({ axis: "grid", buzz, onDrop: (key, to, keys) => move(moveKey(keys, key, to), key) });
  const move = (keys, key) => (list ? onOrder(list.id, keys) : onOrderYear(key, keys));
  const down = useRef(null);
  down.current = drag.onDown;
  useTileHeight(drag.ref, `${layout} ${page}`, columns, shown.length > 0);
  const hold = useMemo(() => (e, id) => down.current(e, id), []);
  const movable = !searching && !selected && sort === "date"; // triés autrement, les jeux ne se déplacent pas
  const grab = movable ? hold : undefined;
  // Les tuiles gardent les mêmes fonctions d'un affichage à l'autre : elles ne se redessinent pas pour rien
  const calls = useRef(null);
  const own = (g) => raw.find((e) => e.id === g.id) || g;
  const flipPick = (id) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  calls.current = { edit: (g) => (selected ? flipPick(g.id) : onEdit(own(g), listId)), menu: (ev, g) => (selected ? ev.preventDefault() : onMenu(ev, own(g), listId)), toggle: (g) => onToggle(listId, own(g)) };
  const act = useMemo(() => ({ edit: (g) => calls.current.edit(g), menu: (ev, g) => calls.current.menu(ev, g), toggle: (g) => calls.current.toggle(g) }), []);
  const onToggleDone = list ? act.toggle : undefined;
  const count = (n, one, more) => `${n} ${n > 1 ? more : one}`;
  const where = [buying && BUY, consoles[0], format, list && status && STATUS_LABEL[status]].filter(Boolean).join(" · ");
  const sub = searching || filtering ? [where, count(shown.length, searching ? "résultat" : "jeu", searching ? "résultats" : "jeux")].filter(Boolean).join(" · ") : entries.length ? count(entries.length, "jeu fini", "jeux finis") : null;
  const heading = searching ? "Résultats" : list ? list.name : `Finis en ${shownYear}`;
  const showcase = !!hero && !searching && !filtering;
  const dashed = { ...BUTTON(desktop), gap: 4, padding: desktop ? "0 12px 0 8px" : "0 14px 0 10px", background: desktop ? "transparent" : T.surfaceContainer, color: desktop ? T.onSurfaceVariant : T.onSurface, whiteSpace: "nowrap" };
  // Les années, puis tes listes
  const pages = (
    <ButtonGroup
      T={T}
      value={list ? list.id : shownYear}
      onPick={(v) => setPick(v === thisYear ? null : v)}
      options={[...years.map((y) => [y, String(y), inYear(y).length]), ...lists.map((l) => [l.id, l.name, l.items.length])]}
      movable={lists.map((l) => l.id)}
      onOrder={(_, ids) => onOrderLists(ids)}
      onMenu={onListMenu}
    >
      <button onClick={onNewList} className="m3-btn morph shrink-0 flex items-center justify-center" style={dashed}>
        <Plus size={18} />
        Nouvelle liste
      </button>
    </ButtonGroup>
  );
  // Sélectionner : les jeux montent sous l'en-tête pour en voir le plus possible
  const startPicking = () => {
    setSelected(selected ? null : NONE);
    if (!selected && headRef.current.getBoundingClientRect().top > window.innerHeight * 0.3) headRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const picked = selected ? selected.filter((id) => shown.some((g) => g.id === id)) : NONE;
  const group = <ButtonGroup T={T} value={active} onPick={(v) => look.setFilter(v === null ? NONE : flipIn(active, v))} options={pills} />;
  const chips = [list && status && [STATUS_LABEL[status], <StatusMark key="m" status={status} T={T} size={16} />, () => look.setStatus(null)], format && [format, null, () => look.setFormat(null)]];
  const byConsole = pills.length > 2 || active.length > 0; // une seule console : rien à filtrer
  return (
    <div>
      <ScreenHeader
        T={T}
        title="Journal"
        sub={sub}
        scrolled={scrolled}
        query={query}
        setQuery={setQuery}
        placeholder="Est-ce que je l'ai fini ?"
        searchLabel="Rechercher dans le journal"
        wide
        hero={showcase && !desktop ? <HeroText x={hero} others={heroOthers} onChoose={onHero} T={T} /> : null}
        onAdd={onAdd}
        addLabel="Ajouter"
        actions={
          <>
            {!list && !searching && all.length > 0 && (
              <IconBtn onClick={() => onWall(shownYear, inYear(shownYear).map((e) => itemOf(e)))} label={`Mur de ${shownYear}`} T={T}>
                <PhotoWall size={24} />
              </IconBtn>
            )}
            {list && (
              <IconBtn onClick={() => onEditList(list)} label="Modifier la liste" T={T}>
                <Pencil size={22} />
              </IconBtn>
            )}
            {all.length > 1 && (
              <IconBtn onClick={() => look.onFilters(!!list)} label="Trier et filtrer" T={T}>
                <SlidersHorizontal size={24} color={sort !== "date" || (!list && oldest) || format || (list && status) ? T.primary : undefined} />
              </IconBtn>
            )}
            {all.length > 0 && <LayoutPick T={T} value={layout} onPick={look.setLayout} />}
            {!desktop && (
              <IconBtn onClick={onSettings} label="Paramètres" T={T}>
                <Settings size={24} />
              </IconBtn>
            )}
          </>
        }
      >
        {!desktop && !searching && <div className="no-scrollbar overflow-x-auto" style={{ padding: "0 16px 12px" }}>{pages}</div>}
      </ScreenHeader>
      <main data-bright={list && status === "done" ? "" : undefined} className={`mx-auto w-full ${desktop ? "" : "max-w-5xl"}`} style={{ padding: desktop ? "12px 24px 40px" : `4px 16px calc(${NAV_H + 48}px + env(safe-area-inset-bottom))` }}>
        {desktop && showcase && <HeroText x={hero} others={heroOthers} onChoose={onHero} T={T} />}
        {desktop && !searching && <PillRow T={T} chips={NONE}>{pages}</PillRow>}
        {desktop && (byConsole || chips.some(Boolean)) && (
          <PillRow T={T} chips={chips}>
            {byConsole && group}
          </PillRow>
        )}
        {!desktop && byConsole && <div className="no-scrollbar overflow-x-auto" style={{ margin: "0 -16px", padding: "0 16px 14px" }}>{group}</div>}
        {!desktop && chips.some(Boolean) && (
          <div className="flex flex-wrap" style={{ gap: 8, marginBottom: 12 }}>
            {chips.filter(Boolean).map(([label, , off]) => (
              <button key={label} onClick={off} aria-label={`Enlever le filtre ${label}`} className="m3-btn flex items-center" style={{ ...BUTTON(false), gap: 6, padding: "0 12px 0 16px", background: T.onSurface, color: INK }}>
                {label}
                <X size={18} />
              </button>
            ))}
          </div>
        )}
        {loaded && !shown.length && (
          <div className="flex flex-col items-center text-center" style={{ gap: 12, padding: showcase ? "36px 24px" : "64px 24px" }}>
            {showcase ? null : list ? <ListChecks size={48} color={T.primary} /> : <Trophy size={48} color={T.primary} />}
            <span style={{ fontSize: 18, fontWeight: 600 }}>{filtering && all.length ? "Aucun jeu avec ces filtres" : searching ? "Pas dans tes jeux finis" : list ? "Cette liste est vide" : `Aucun jeu fini en ${shownYear} pour l'instant`}</span>
            {!searching && !all.length && <span style={{ fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant, maxWidth: 420 }}>{list ? "Ajoute les jeux que tu veux, même ceux que tu n'as pas." : "Les jeux que tu passes en « Terminé » arrivent ici tout seuls. Chaque année a sa page."}</span>}
            {filtering && all.length > 0 && <Btn T={T} kind="tonal" onClick={look.clear}>Voir tous les jeux</Btn>}
            {list && !all.length && (
              <Btn T={T} kind="primary" onClick={onAdd} icon={<Plus size={desktop ? 18 : 20} />}>
                Ajouter des jeux
              </Btn>
            )}
          </div>
        )}
        {shown.length > 0 && (
          <div ref={headRef} style={{ marginBottom: 8, scrollMarginTop: desktop ? 84 : "calc(132px + env(safe-area-inset-top))" }}>
            <RowHead
              T={T}
              label={heading}
              count={finished && !status ? `${finished} sur ${shown.length} finis` : shown.length}
              action={
                <button onClick={startPicking} aria-pressed={!!selected} className="m3-btn shrink-0 flex items-center" style={{ ...BUTTON(desktop), gap: 6, padding: desktop ? "0 12px 0 9px" : "0 14px 0 11px", background: selected ? T.onSurface : T.surfaceContainer, color: selected ? INK : T.onSurface }}>
                  <ListChecks size={18} />
                  {selected ? "Terminer" : "Sélectionner"}
                </button>
              }
            />
          </div>
        )}
        {shown.length > 0 &&
          (layout === "shelf" ? (
            <Shelves key={page} list={shown.map((g) => ({ g, group: consoleGroup(g.console) }))} groups={groups} single={sort !== "console" || consoles.length === 1} T={T} statuses={statuses} ranks={ranks} onEdit={act.edit} onMenu={act.menu} onToggleDone={onToggleDone} onOrder={movable ? move : undefined} onOpen={(name) => look.setFilter([name])} scope={scope} startY={startY} />
          ) : layout === "list" ? (
            <div ref={drag.ref} key={`list ${page}`} className={`flex flex-col ${desktop ? "" : "mx-auto max-w-2xl"}`} style={{ gap: desktop ? 1 : 2 }}>
              {shown.slice(0, many).map((g, i) => (
                <CollectionRow key={g.id} g={g} n={ranks.get(g.id)} status={statuses ? statuses.get(g.id) : undefined} letter={null} first={i === 0} last={i === shown.length - 1} T={T} query={dq} onEdit={act.edit} onMenu={act.menu} onToggleDone={onToggleDone} grab={grab} />
              ))}
            </div>
          ) : (
            <div ref={drag.ref} key={`grid ${page}`} className="grid" style={{ gridTemplateColumns: desktop ? `repeat(${columns}, minmax(0, 1fr))` : "repeat(auto-fill, minmax(min(30%, 150px), 1fr))", gap: desktop ? "20px 16px" : "16px 10px" }}>
              {shown.slice(0, many).map((g) => (
                <JournalTile key={g.id} e={g} n={ranks.get(g.id)} showYear={searching} status={statuses ? statuses.get(g.id) : undefined} T={T} query={dq} onEdit={act.edit} onMenu={act.menu} onToggle={act.toggle} grab={grab} picked={selected ? selected.includes(g.id) : undefined} />
              ))}
            </div>
          ))}
      </main>
      {selected && shown.length > 0 && (
        <SelectBar
          T={T}
          n={picked.length}
          all={picked.length === shown.length}
          what={list ? "Retirer de la liste" : "Retirer du Journal"}
          onAll={() => setSelected(picked.length === shown.length ? NONE : shown.map((g) => g.id))}
          onRemove={() => onRemoveMany(picked, listId)}
          onClose={() => setSelected(null)}
          left={left}
        />
      )}
    </div>
  );
}

// Toutes les jaquettes de l'année en une image
function WallSheet({ year, items, T, onClose }) {
  const desktop = useContext(Desktop);
  const [made, setMade] = useState(null); // { blob, url }
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let here = true;
    let url = null;
    const by = new Map();
    items.forEach((e) => e.console && by.set(consoleGroup(e.console), (by.get(consoleGroup(e.console)) || 0) + 1));
    const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, n]) => `${name} ${n}`);
    drawWall({ title: String(year), sub: [`${items.length} ${items.length > 1 ? "jeux finis" : "jeu fini"}`, ...top].join("  ·  "), items, font: FONT, colors: ["#3A3F52", "#4A3B4F", "#36493F", "#524536"] })
      .then((blob) => {
        if (!here) return;
        url = URL.createObjectURL(blob);
        setMade({ blob, url });
      })
      .catch(() => here && setFailed(true));
    return () => {
      here = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);
  return (
    <div className="flex flex-col px-6 pt-2" style={{ gap: 14 }}>
      <SheetTitle style={{ marginBottom: 0 }}>Mur de {year}</SheetTitle>
      <div className="flex items-center justify-center" style={{ minHeight: 240 }}>
        {made ? <img src={made.url} alt={`Les ${items.length} jeux finis en ${year}`} style={{ maxWidth: "100%", maxHeight: desktop ? "56vh" : "58vh", borderRadius: desktop ? SHAPE.macCard : SHAPE.card, animation: "popIn 240ms ease" }} /> : <span style={{ fontSize: 14, color: T.onSurfaceVariant }}>{failed ? "L'image n'a pas pu être créée." : "Je rassemble les jaquettes…"}</span>}
      </div>
      <div className="flex justify-end" style={{ gap: 8 }}>
        <Btn T={T} kind={desktop ? "plain" : "tonal"} onClick={onClose} style={desktop ? undefined : { ...WIDE(false), flex: "1 1 0", padding: 0 }}>Fermer</Btn>
        <Btn T={T} kind="primary" disabled={!made} onClick={() => exportImage(`Rota-${year}.jpg`, made.blob)} style={desktop ? undefined : { ...WIDE(false), flex: "1 1 0", padding: 0 }}>{desktop ? "Enregistrer l'image" : "Partager"}</Btn>
      </div>
    </div>
  );
}

function ListSheet({ initial, T, onSave, onDelete, onClose }) {
  const desktop = useContext(Desktop);
  const [name, setName] = useState(initial.name);
  const save = () => name.trim() && onSave({ id: initial.id, name });
  return (
    <div className="flex flex-col gap-3 px-6 pt-2">
      <SheetTitle>{initial.id ? "Modifier la liste" : "Nouvelle liste"}</SheetTitle>
      <Field value={name} onChange={setName} placeholder="Nom (ex. : À faire en 2027)" T={T} autoFocus={desktop || !initial.id} onEnter={save} />
      <div className="flex items-center gap-2 pt-3">
        {initial.id && (
          <Btn T={T} kind="danger" onClick={() => onDelete(initial.id)}>
            Supprimer
          </Btn>
        )}
        <span className="flex-1" />
        <Btn T={T} onClick={onClose}>Annuler</Btn>
        <Btn T={T} kind="primary" onClick={save} disabled={!name.trim()}>{initial.id ? "Enregistrer" : "Créer"}</Btn>
      </div>
    </div>
  );
}

// Ajout ou modification d'un jeu, dans une année ou dans une liste
function JournalSheet({ initial, collection, taken, T, onSave, onQuick, onClose }) {
  const desktop = useContext(Desktop);
  const [name, setName] = useState(initial.name || "");
  const [cons, setCons] = useState(initial.console || "");
  const [year, setYear] = useState(initial.year);
  const [added, setAdded] = useState("");
  const areaRef = useRef(null);
  const thisYear = new Date().getFullYear();
  const years = [...new Set([...Array.from({ length: desktop ? 5 : 4 }, (_, i) => thisYear - i), initial.year || thisYear])].sort((a, b) => b - a);
  const names = name.split("\n").map((n) => n.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  const save = () => names.length && onSave({ list: initial.list, names, console: cons || undefined, year });
  // Un seul nom en cours de frappe : propose les jeux de la collection qui n'y sont pas encore
  const dq = useDeferredValue(name);
  const found = useMemo(() => {
    if (dq.trim().length < 2 || dq.includes("\n")) return NONE;
    const q = searchForms(dq);
    const have = new Set(taken.filter((x) => initial.list || yearOf(x) === year).map((x) => keyOf(x.name)));
    const seen = new Set();
    return collection.filter((g) => matchesGame(searchForms(g.name), q) && !have.has(keyOf(g.name)) && !seen.has(keyOf(g.name)) && seen.add(keyOf(g.name))).slice(0, 5);
  }, [dq, collection, taken, year]);
  const quick = (g) => {
    onQuick({ name: g.name, console: choicesFor(g.console) ? undefined : g.console, cover: noCover(g.cover) || g.cover.startsWith("data:") ? undefined : g.cover }, { list: initial.list, year });
    setAdded(g.name);
    setName("");
    buzz("light");
    if (areaRef.current) areaRef.current.focus();
  };
  return (
    <div className="flex flex-col gap-3 px-6 pt-2">
      <SheetTitle>{initial.list ? `Ajouter à « ${initial.listName} »` : "Ajouter un jeu fini"}</SheetTitle>
        <textarea
          ref={areaRef}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (e.target.value) setAdded("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
          }}
          autoFocus={!!desktop}
          rows={desktop ? 4 : 3}
          placeholder={`Nom du jeu\n(ou une liste, un jeu par ligne${initial.list ? "" : ", du premier fini au dernier"})`}
          aria-label="Jeux à ajouter"
          className={desktop ? "px-2.5 py-2 outline-none" : "px-5 py-3 outline-none"}
          style={{ background: T.surfaceContainerHighest, color: T.onSurface, fontSize: desktop ? 13 : 16, lineHeight: desktop ? "19px" : "24px", borderRadius: desktop ? SHAPE.mac : SHAPE.card, resize: desktop ? "vertical" : "none" }}
        />
      {added && !name && (
        <span className="px-1 flex items-center" style={{ gap: 6, fontSize: 13, color: T.success }}>
          <Check size={16} />« {added} » ajouté. Tu peux continuer.
        </span>
      )}
      {found.length > 0 && (
        <div className="flex flex-col" style={{ gap: desktop ? 1 : 2 }}>
          {found.map((g, i) => (
            <button key={g.id} data-found={g.id} onClick={() => quick(g)} aria-label={`Ajouter ${g.name}`} className="m3-btn flex items-center text-left min-w-0" style={{ minHeight: desktop ? 40 : 56, gap: 10, padding: desktop ? "4px 10px" : "6px 12px", background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, borderRadius: groupShape(desktop, i === 0, i === found.length - 1), color: T.onSurface }}>
              <span className="shrink-0" style={{ width: desktop ? 24 : 33 }}>
                <Cover cover={g.cover} T={T} radius={desktop ? 5 : 8} icon={14} />
              </span>
              <span className="flex-1 min-w-0" style={{ fontSize: desktop ? 13 : 15, lineHeight: "20px", overflowWrap: "anywhere" }}>{g.name}</span>
              {g.console && <Tag T={T} look={consoleColor(g.console)} column title={g.console}>{g.console}</Tag>}
              <Plus size={20} color={T.primary} className="shrink-0" />
            </button>
          ))}
        </div>
      )}
      {!initial.list && (
        <>
          <FieldLabel T={T}>Fini en</FieldLabel>
          <Choices label="Année" value={year} options={years.map((y) => [y, String(y)])} onPick={setYear} T={T} />
        </>
      )}
      <FieldLabel T={T}>Console</FieldLabel>
      <PlatformChips value={cons} onPick={setCons} T={T} presets={[...new Set([...getSupports().map((x) => x.name), initial.console])].filter(Boolean)} />
      <div className="flex items-center gap-2 pt-3">
        <span className="flex-1" />
        <Btn T={T} onClick={onClose}>{added && !name ? "Terminé" : "Annuler"}</Btn>
        <Btn T={T} kind="primary" onClick={save} disabled={!names.length}>
          {names.length > 1 ? `Ajouter ${names.length} jeux` : "Ajouter"}
        </Btn>
      </div>
    </div>
  );
}

// Jeux enregistrés « PS4/PS5 » : Wikipédia range d'office ceux sortis sur une seule des deux, le reste se choisit
function SortSheet({ T, games, onSave, onClose }) {
  const desktop = useContext(Desktop);
  const [list] = useState(() => [...games].sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base", numeric: true })));
  const [picks, setPicks] = useState(() => new Map());
  const [found, setFound] = useState(null); // null pendant la recherche, puis les jeux reconnus
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    let live = true;
    const page = (g) => (g.cover && g.cover.startsWith("wiki:") ? g.cover.slice(5) : g.name.replace(/ :/g, ":"));
    const ids = [...new Set(list.flatMap((g) => placesOf(g.console)))];
    findConsoles(list.map(page), ids)
      .then((known) => {
        const sure = new Map();
        for (const g of list) {
          const on = choicesFor(g.console).filter((c) => (known.get(page(g)) || []).some((id) => placesOf(c).includes(id)));
          if (on.length === 1) sure.set(g.id, on[0]);
        }
        if (!live) return;
        setPicks((now) => new Map([...sure, ...now]));
        setFound(new Set(sure.keys()));
      })
      .catch(() => live && (setOffline(true), setFound(new Set())));
    return () => {
      live = false;
    };
  }, [list]);
  const pick = (g, v) => {
    buzz("light");
    setPicks((now) => {
      const next = new Map(now);
      if (v) next.set(g.id, v);
      else next.delete(g.id);
      return next;
    });
  };
  const mine = found ? list.filter((g) => !found.has(g.id)) : list;
  const sure = found ? list.filter((g) => found.has(g.id)) : NONE;
  const kinds = [...new Set(mine.map((g) => g.console))];
  const left = mine.filter((g) => !picks.has(g.id));
  const small = { fontSize: desktop ? 13 : 14, lineHeight: desktop ? "18px" : "20px", color: T.onSurfaceVariant };
  const rows = (items) => (
    <div className="flex flex-col" style={{ gap: desktop ? 1 : 2 }}>
      {items.map((g, i) => (
        <div key={g.id} data-sort={g.id} className="flex items-center" style={{ minHeight: desktop ? 40 : 56, gap: desktop ? 10 : 12, padding: desktop ? "4px 5px 4px 12px" : "8px 8px 8px 16px", background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, borderRadius: groupShape(desktop, i === 0, i === items.length - 1) }}>
          <span className="flex-1 min-w-0" style={{ fontSize: desktop ? 13 : 15, lineHeight: "20px", overflowWrap: "anywhere" }}>{g.name}</span>
          <div className="shrink-0" role="group" aria-label={`Console de ${g.name}`}>
            <PlatformChips T={T} value={picks.get(g.id)} presets={choicesFor(g.console) || NONE} inline onPick={(v) => pick(g, v)} rest={desktop ? T.surfaceContainerHigh : T.surfaceContainerHighest} />
          </div>
        </div>
      ))}
    </div>
  );
  const head = (label, n) => (
    <span style={{ fontSize: desktop ? 13 : 14, fontWeight: 600, padding: "0 4px" }}>
      {label} <span style={{ fontWeight: 400, color: T.onSurfaceVariant }}>{n}</span>
    </span>
  );
  const back = desktop ? T.surfaceContainerHigh : T.surfaceContainer;
  return (
    <div className="flex flex-col px-6 pt-2" style={{ gap: desktop ? 12 : 14 }}>
      <SheetTitle style={{ marginBottom: 0 }}>Ranger par console</SheetTitle>
      <span aria-live="polite" style={small}>
        {!found
          ? "Rota cherche la console de tes jeux…"
          : offline
            ? "Pas de réponse de Wikipédia : choisis toi-même, ou réessaie plus tard."
            : sure.length
              ? `Rota a reconnu ${sure.length} ${sure.length > 1 ? "jeux sortis" : "jeu sorti"} sur une seule console.${mine.length ? " Choisis pour les autres, ou garde-les pour plus tard." : ""}`
              : "Ces jeux sont sortis sur plusieurs consoles : choisis la tienne."}
      </span>
      {mine.length > 0 && (
        <>
          {head("À toi de choisir", mine.length)}
          {left.length > 1 &&
            kinds.filter((k) => left.some((g) => g.console === k)).map((k) => (
              <div key={k} className="flex items-center" style={{ gap: 10, padding: "0 4px", marginTop: -4 }}>
                <span className="flex-1 min-w-0" style={small}>Tout le reste{kinds.length > 1 ? ` (${k})` : ""} sur</span>
                <PlatformChips
                  T={T}
                  presets={choicesFor(k) || NONE}
                  inline
                  onPick={(v) => {
                    buzz("light");
                    setPicks((now) => new Map([...now, ...left.filter((g) => g.console === k).map((g) => [g.id, v])]));
                  }}
                  rest={desktop ? T.surfaceContainerHighest : undefined}
                />
              </div>
            ))}
          {rows(mine)}
        </>
      )}
      {sure.length > 0 && (
        <>
          <span style={{ height: 0 }} />
          {head("Reconnus par Rota", sure.length)}
          {rows(sure)}
        </>
      )}
      <div className="flex items-center gap-2" style={{ position: "sticky", bottom: desktop ? -20 : "calc(-16px - env(safe-area-inset-bottom))", margin: "0 -24px", padding: `10px 24px ${desktop ? "20px" : "calc(16px + env(safe-area-inset-bottom))"}`, marginBottom: desktop ? -20 : "calc(-16px - env(safe-area-inset-bottom))", background: back, zIndex: 1 }}>
        <span className="flex-1" />
        <Btn T={T} onClick={onClose}>Annuler</Btn>
        <Btn T={T} kind="primary" onClick={() => onSave(picks)} disabled={!picks.size}>
          {picks.size ? `Ranger ${picks.size} ${picks.size > 1 ? "jeux" : "jeu"}` : "Ranger"}
        </Btn>
      </div>
    </div>
  );
}

// Ajout (un jeu, ou une liste collée) et modification
// La fiche d'un jeu de la collection
function GameSheet({ initial, status: savedStatus, items, consoles, licence, leave, T, onSave, onDelete, onLicence, onClose }) {
  const [name, setName] = useState(initial.name);
  const [cons, setCons] = useState(initial.console || "");
  const [cover, setCover] = useState(initial.cover);
  const [status, setStatus] = useState(savedStatus || "todo");
  const [note, setNote] = useState(initial.note || "");
  // have : le format qu'on possède, rien si on ne l'a pas encore. want : celui à acheter
  const [have, setHave] = useState(notOwned(initial) ? null : initial.format || "Physique");
  const [want, setWant] = useState(initial.want || null);
  // Déjà en démat : on peut le vouloir en plus en physique. Sinon, à acheter veut dire qu'on ne l'a pas
  const extra = have && (want ? want !== have : have === "Démat");
  const other = have === "Démat" ? "Physique" : "Démat";
  useEffect(() => {
    if (cover) loadCovers([cover]);
  }, [cover]);
  const title = name.trim() || initial.name;
  const twin = title !== initial.name && items.find((g) => g.id !== initial.id && keyOf(g.name) === keyOf(title) && g.console === cons);
  const next = { name: title, console: cons, cover, note: note.trim() || undefined, format: have || want, want: want || undefined };
  const dirty = status !== (savedStatus || "todo") || Object.keys(next).some((k) => (next[k] || "") !== ((k === "format" ? initial.format || "Physique" : initial[k]) || ""));
  const save = useSaveOnLeave({ leave, dirty, onClose, commit: (keep) => onSave({ id: initial.id, names: [title], ...next, status, keep }) });
  const setFormat = (f) => {
    if (have) setHave(f), setWant(null);
    else setWant(f);
  };
  const toggleBuy = () => {
    if (extra) return setWant(want ? null : other);
    setHave(want);
    setWant(have);
  };
  const all = { id: initial.id, names: [title], ...next, status };
  const bought = () => onSave({ ...all, format: want, want: undefined, bought: true });
  const G = glassy(T);
  return (
    <GamePage
      T={T}
      name={name}
      setName={setName}
      cover={cover}
      setCover={setCover}
      shown={picOf({ ...initial, console: cons, cover })}
      kicker={[cons, have || "À acheter", STATUS_LABEL[status]].filter(Boolean).join(" · ")}
      warn={twin && `Tu as déjà ce jeu${cons ? ` sur ${cons}` : ""}.`}
      cta={!have && initial.want ? { label: "C'est acheté", Icon: ShoppingBag, go: bought } : ctaOf(status, (st) => onSave({ ...all, status: st }))}
      family={licence && { ...licence, onOpen: onLicence }}
      remove="Supprimer"
      onRemove={() => onDelete(initial)}
      onDone={save}
    >
      <StatusRow T={T} value={status} onPick={setStatus} />
      <ConsoleRow T={G} value={cons} onPick={setCons} presets={consoles} />
      <Row T={G} Icon={Disc3} label={have ? "Format" : "Format à acheter"}>
        <Segments T={G} label="Format" options={FORMATS.map((f) => [f, f])} value={have || want} onPick={setFormat} />
      </Row>
      <div>
        <button onClick={toggleBuy} role="switch" aria-checked={!!want} aria-label={extra ? `À acheter en ${lower(other)}` : "À acheter"} className="m3-btn w-full block text-left" style={{ color: G.onSurface }}>
          <Row T={G} Icon={ShoppingBag} color={want ? BUY_BG : undefined} label={extra ? `À acheter en ${lower(other)}` : "À acheter"}>
            <Switch on={!!want} T={G} />
          </Row>
        </button>
        <Collapse open={!!initial.want && !!want && !!have}>
          <div style={{ padding: "0 12px 12px" }}>
            <Btn T={G} onClick={bought} icon={<Check size={18} />} style={{ width: "100%", background: "rgba(255,255,255,0.14)" }}>
              {`Je l'ai acheté en ${lower(want || other)}`}
            </Btn>
          </div>
        </Collapse>
      </div>
      <WriteRow T={G} Icon={StickyNote} value={note} onChange={setNote} placeholder="Ajouter une note" onEnter={save} />
    </GamePage>
  );
}

// Un jeu d'une licence
function LicenceGameSheet({ initial, licence, family, leave, T, onSave, onDelete, onClose }) {
  const supports = useSupports();
  const [x, setX] = useState(initial);
  const put = (k) => (v) => setX((was) => ({ ...was, [k]: v }));
  useEffect(() => {
    if (x.cover) loadCovers([x.cover]);
  }, [x.cover]);
  const next = { ...x, name: x.name.trim() || initial.name };
  const dirty = Object.keys(initial).some((k) => (next[k] || "") !== (initial[k] || ""));
  const save = useSaveOnLeave({ leave, dirty, onClose, commit: (keep) => onSave(next, keep) });
  const game = initial.category === "jeux";
  const G = glassy(T);
  return (
    <GamePage
      T={T}
      name={x.name}
      setName={put("name")}
      cover={x.cover}
      setCover={put("cover")}
      shown={x.cover === initial.cover && initial.pic ? initial.pic : x.cover}
      look={initial.look}
      kicker={[licence, x.platform, STATUS_LABEL[x.status]].filter(Boolean).join(" · ")}
      cta={ctaOf(x.status, (st) => onSave({ ...next, status: st }))}
      family={family}
      remove="Supprimer"
      onRemove={onDelete}
      onDone={save}
    >
      <StatusRow T={T} value={x.status} onPick={put("status")} />
      {game && <ConsoleRow T={G} value={x.platform} onPick={put("platform")} presets={[...new Set([...supports.map((c) => c.name), initial.platform])].filter(Boolean)} />}
      {game && (
        <Row T={G} Icon={ShoppingBag} color={x.own === "no" ? BUY_BG : undefined} label="Je l'ai ?">
          <Segments T={G} label="Je l'ai ?" options={[["auto", "Auto"], ["yes", "Oui"], ["no", "Non"]]} value={x.own} onPick={put("own")} />
        </Row>
      )}
      <WriteRow T={G} Icon={StickyNote} value={x.note} onChange={put("note")} placeholder="Ajouter une note" onEnter={save} />
      <WriteRow T={G} Icon={Link2} value={x.link} onChange={put("link")} placeholder="Ajouter un lien" onEnter={save} />
    </GamePage>
  );
}

// Un jeu du Journal, ou d'une liste
function JournalGameSheet({ initial, shown, listName, leave, T, onSave, onDelete, onClose }) {
  const first = noCover(initial.cover) ? undefined : initial.cover;
  const [name, setName] = useState(initial.name);
  const [cons, setCons] = useState(initial.console || "");
  const [cover, setCover] = useState(first);
  const [year, setYear] = useState(initial.year);
  useEffect(() => {
    if (cover) loadCovers([cover]);
  }, [cover]);
  const title = name.trim() || initial.name;
  const dirty = title !== initial.name || cons !== (initial.console || "") || cover !== first || year !== initial.year;
  const save = useSaveOnLeave({ leave, dirty, onClose, commit: (keep) => onSave({ id: initial.id, list: initial.list, names: [title], console: cons || undefined, cover, year, keep }) });
  const now = new Date().getFullYear();
  const years = [...new Set([...Array.from({ length: 8 }, (_, i) => now - i), initial.year || now])].sort((a, b) => b - a);
  const G = glassy(T);
  return (
    <GamePage T={T} name={name} setName={setName} cover={cover} setCover={setCover} shown={cover === undefined || cover === first ? shown : cover} kicker={[initial.list ? listName : `Fini en ${year}`, cons].filter(Boolean).join(" · ")} remove={initial.list ? "Retirer de la liste" : "Retirer du Journal"} onRemove={() => onDelete(initial)} onDone={save}>
      {!initial.list && (
        <FoldRow T={G} Icon={Trophy} label="Fini en" value={String(year)}>
          {(close) => <Choices label="Année" cols={4} value={year} options={years.map((y) => [y, String(y)])} onPick={(y) => (setYear(y), close())} T={G} rest={G.surfaceContainer} />}
        </FoldRow>
      )}
      <ConsoleRow T={G} value={cons} onPick={setCons} presets={[...new Set([...getSupports().map((x) => x.name), initial.console])].filter(Boolean)} />
    </GamePage>
  );
}

// Ajouter un jeu, ou toute une liste
function CollectionSheet({ initial, items, consoles, T, onSave, onImport, onClose }) {
  const desktop = useContext(Desktop);
  const [name, setName] = useState(initial.name || "");
  const [cons, setCons] = useState(initial.console || "");
  const [format, setFormat] = useState(initial.want || "Physique");
  const [buy, setBuy] = useState(!!initial.want);
  const names = name.split("\n").map((n) => n.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  const wanted = new Set(names.map((n) => searchForms(n).digits));
  const owned = items.filter((g) => wanted.has(searchForms(g.name).digits));
  const ready = names.length > 0 && !!cons;
  const pasted = /^\s*\{[\s\S]*\}\s*$/.test(name); // une sauvegarde collée telle quelle
  const save = () => (pasted ? onImport(new Blob([name])) : ready && onSave({ from: initial.from, names, console: cons, format, want: buy ? format : undefined }));
  return (
    <div className="flex flex-col gap-3 px-6 pt-2">
      <SheetTitle>Ajouter à la collection</SheetTitle>
      <textarea
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
        }}
        autoFocus={!!desktop}
        rows={desktop ? 4 : 3}
        placeholder={"Nom du jeu\n(ou colle une liste, un jeu par ligne)"}
        aria-label="Jeux à ajouter"
        className={desktop ? "px-2.5 py-2 outline-none" : "px-5 py-3 outline-none"}
        style={{ background: T.surfaceContainerHighest, color: T.onSurface, fontSize: desktop ? 13 : 16, lineHeight: desktop ? "19px" : "24px", borderRadius: desktop ? SHAPE.mac : SHAPE.card, resize: desktop ? "vertical" : "none" }}
      />
      {owned.length > 0 && (
        <span className="px-1" style={{ fontSize: 13, lineHeight: "18px", color: "#FFCC80" }}>
          Déjà dans ta collection : {owned.slice(0, 3).map((g) => `${g.name}${g.console || notOwned(g) ? ` (${[g.console, notOwned(g) && "à acheter"].filter(Boolean).join(", ")})` : ""}`).join(", ")}
          {owned.length > 3 ? ` et ${owned.length - 3} autres` : ""}
        </span>
      )}
      <FieldLabel T={T}>Console</FieldLabel>
      <PlatformChips value={cons} onPick={setCons} T={T} presets={consoles} />
      <RowGroup T={T}>
        <Row T={T} Icon={Disc3} label={buy ? "Format à acheter" : "Format"}>
          <Segments T={T} label="Format" options={FORMATS.map((f) => [f, f])} value={format} onPick={setFormat} />
        </Row>
        <button onClick={() => setBuy(!buy)} role="switch" aria-checked={buy} aria-label="À acheter" className="m3-btn w-full block text-left" style={{ color: T.onSurface }}>
          <Row T={T} Icon={ShoppingBag} color={buy ? BUY_BG : undefined} label="À acheter">
            <Switch on={buy} T={T} />
          </Row>
        </button>
      </RowGroup>
      <div className="flex items-center gap-2 pt-3">
        {!pasted && (desktop || !names.length) && (
          <Btn T={T} onClick={() => onImport()} icon={<Upload size={desktop ? 16 : 20} />}>
            Importer
          </Btn>
        )}
        <span className="flex-1" />
        <Btn T={T} onClick={onClose}>Annuler</Btn>
        <Btn T={T} kind="primary" onClick={save} disabled={!ready && !pasted}>
          {pasted ? "Importer" : names.length > 1 ? `Ajouter ${names.length} jeux` : "Ajouter"}
        </Btn>
      </div>
    </div>
  );
}

// Grand titre qui défile, puis barre de recherche qui reste en haut
function ScreenHeader({ hero, onBack, T, title, sub, scrolled, query, setQuery, placeholder, searchLabel, onEnter, actions, wide, onAdd, addLabel, addIcon, children }) {
  const desktop = useContext(Desktop);
  const narrow = useContext(Rail);
  const finder = useRef(null);
  const width = wide ? "max-w-5xl" : "max-w-md";
  if (desktop) {
    const rail = narrow;
    return (
      <header
        className="sticky top-0 z-30 titlebar"
        style={{ ...frosted(T, scrolled), borderBottom: `1px solid ${scrolled ? T.outlineVariant : "transparent"}` }}
      >
      <div
        className="flex items-center"
        style={{
          height: 72,
          gap: 8,
          paddingLeft: rail ? `max(24px, calc(env(titlebar-area-x, 0px) - ${RAIL_W - 12}px))` : 24,
          paddingRight: "max(24px, calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw) + 12px))",
        }}
      >
        {onBack && (
          <button onClick={onBack} aria-label="Toutes les licences" title="Toutes les licences (Échap)" className="m3-btn shrink-0 flex items-center justify-center" style={{ ...ICON_BUTTON(true), marginLeft: -6, color: T.onSurfaceVariant }}>
            <ArrowLeft size={20} />
          </button>
        )}
        <h1 data-flip="move" className={`m-0 ${onBack ? "min-w-0 truncate" : "shrink-0"}`} style={{ fontSize: 25, fontWeight: 700, letterSpacing: "-0.5px" }}>{title}</h1>
        {sub && <span data-flip="move" className="truncate" style={{ fontSize: 13, color: T.onSurfaceVariant, marginLeft: 4, fontVariantNumeric: "tabular-nums" }}>{sub}</span>}
        <span className="flex-1" />
        <div className="flex items-center min-w-0" style={{ width: 260, height: 34, gap: 8, padding: "0 6px 0 10px", borderRadius: SHAPE.mac, background: T.surfaceContainerHigh }}>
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
        <button onClick={onAdd} className="m3-btn flex items-center shrink-0" style={{ height: 34, gap: 6, padding: "0 14px 0 10px", borderRadius: SHAPE.mac, background: T.primary, color: T.onPrimary, fontSize: 14, fontWeight: 500 }}>
          {addIcon || <Plus size={18} />}
          {addLabel}
        </button>
      </div>
      {rail && children && <div style={{ marginLeft: 8 }}>{children}</div>}
      </header>
    );
  }
  if (onBack) {
    return (
      <header className="sticky top-0 z-30" style={{ ...frosted(T, scrolled), paddingTop: "env(safe-area-inset-top)" }}>
        <div className="mx-auto w-full max-w-5xl flex items-center" style={{ height: 64, padding: "0 4px" }}>
          <IconBtn onClick={onBack} label="Toutes les licences" T={T}>
            <ArrowLeft size={24} />
          </IconBtn>
          <span className="flex flex-col flex-1 min-w-0" style={{ padding: "0 4px" }}>
            <h1 className="m-0 truncate" style={{ fontSize: 20, lineHeight: "26px", fontWeight: 650, fontVariationSettings: ROUND }}>{title}</h1>
            {sub && <span className="truncate" style={{ fontSize: 13, lineHeight: "18px", color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>{sub}</span>}
          </span>
          {actions}
        </div>
      </header>
    );
  }
  return (
    <>
      <div className={`mx-auto w-full ${width} flex items-center`} style={{ padding: "calc(18px + env(safe-area-inset-top)) 6px 2px 20px" }}>
        <span className="flex-1 min-w-0">
          <h1 className="m-0" style={{ fontSize: 32, lineHeight: "38px", fontWeight: 700, letterSpacing: "-0.6px" }}>{title}</h1>
          {sub && !hero && <span className="block truncate" style={{ fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant, fontVariantNumeric: "tabular-nums" }}>{sub}</span>}
        </span>
        {hero && (
          <IconBtn
            onClick={() => {
              const field = finder.current;
              window.scrollTo({ top: field.getBoundingClientRect().top + window.scrollY - 12 });
              field.focus({ preventScroll: true });
            }}
            label="Rechercher"
            T={T}
          >
            <Search size={24} />
          </IconBtn>
        )}
        {actions}
      </div>
      {hero}
      <header className="sticky top-0 z-30" style={{ ...frosted(T, scrolled), paddingTop: "env(safe-area-inset-top)" }}>
        <div className={`mx-auto w-full ${width}`}>
          <div className="flex items-center px-4" style={{ height: 64 }}>
            <div className="flex-1 flex items-center gap-3 rounded-full pl-5 min-w-0" style={{ height: 48, paddingRight: 8, background: hero && !scrolled ? "rgba(255,255,255,0.13)" : T.surfaceContainerHigh, transition: "background-color 200ms ease" }}>
              <Search size={21} color={T.onSurfaceVariant} className="shrink-0" />
              <input
                ref={finder}
                data-fixed-field
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onEnter && onEnter()}
                placeholder={placeholder}
                aria-label={searchLabel}
                className="flex-1 min-w-0 bg-transparent outline-none"
                style={{ color: T.onSurface, fontSize: 16 }}
              />
              {query && (
                <button onClick={() => setQuery("")} className="m3-btn shrink-0 rounded-full flex items-center justify-center" style={{ width: 40, height: 40, color: T.onSurfaceVariant }} aria-label="Effacer">
                  <X size={22} />
                </button>
              )}
            </div>
          </div>
          {children}
        </div>
      </header>
    </>
  );
}

const frosted = (T, on) => ({
  background: on ? glass(T.surface, 0.72) : "transparent",
  backdropFilter: on ? "blur(24px) saturate(1.4)" : "none",
  WebkitBackdropFilter: on ? "blur(24px) saturate(1.4)" : "none",
});

// Groupe de boutons reliés : le bouton choisi devient une pilule
// Filtres et listes, sur une ligne qui défile. onOrder : ceux dont la clé est dans `movable` se déplacent en les glissant
// value : une clé, ou un tableau si plusieurs choix sont possibles (vide : la clé null)
function ButtonGroup({ options, value, onPick, T, movable, onOrder, onMenu, start, children }) {
  const desktop = useContext(Desktop);
  const many = Array.isArray(value);
  const isOn = (key) => (many ? (key === null ? !value.length : value.includes(key)) : key === value);
  const drag = useReorder({ axis: "x", buzz, lift: (key) => (isOn(key) ? {} : { background: desktop ? T.outlineVariant : T.surfaceContainerHighest }), onDrop: (key, to, keys) => onOrder(key, moveKey(keys, key, to)) });
  const grab = (key) => (onOrder && movable.includes(key) ? { "data-order": key, onPointerDown: (e) => drag.onDown(e, key) } : null);
  // Le choix en cours reste visible quand il change ailleurs (un avancement remet « Tous »)
  useEffect(() => {
    const all = drag.ref.current ? [...drag.ref.current.querySelectorAll("[aria-pressed=true]")] : [];
    const on = all.length > 1 ? null : all[0]; // plusieurs choix : la rangée ne bouge pas sous le doigt
    const row = drag.ref.current && drag.ref.current.parentElement;
    if (!on || !row) return;
    const [a, b] = [on.getBoundingClientRect(), row.getBoundingClientRect()];
    const by = a.left < b.left + 16 ? a.left - b.left - 16 : a.right > b.right - 16 ? a.right - b.right + 16 : 0;
    if (by) row.scrollBy({ left: by, behavior: "smooth" });
  }, [String(value)]);
  return (
    <div ref={drag.ref} className="flex" style={{ gap: desktop ? 6 : 8, width: "max-content" }}>
      {start}
      {options.map(([key, label, n, color]) => {
        const on = isOn(key);
        return (
          <button
            key={String(key)}
            {...grab(key)}
            onClick={() => onPick(key)}
            onContextMenu={onMenu ? (e) => onMenu(e, key) : undefined}
            aria-pressed={on}
            className="m3-btn morph shrink-0 flex items-center justify-center"
            style={{
              ...BUTTON(desktop),
              gap: 6,
              padding: desktop ? "0 12px" : "0 14px",
              whiteSpace: "nowrap",
              background: on ? T.onSurface : desktop ? "transparent" : T.surfaceContainer,
              color: on ? INK : desktop ? T.onSurfaceVariant : T.onSurface,
            }}
          >
            {color && <ConsoleDot color={color.bg} size={7} />}
            {label}
            {n !== undefined && (desktop || on) && <span style={{ opacity: 0.7, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{n}</span>}
          </button>
        );
      })}
      {children}
    </div>
  );
}

// Barre latérale des grands écrans, posée sur l'image de la page. Repliée ou non, chaque icône garde sa place : seuls les noms s'effacent
// playing : le jeu en cours, toujours sous la main
function Sidebar({ all: overview, onAll, onOrder, onConsoleMenu, T, view, filter, status, statusCounts, onStatus, onPick, groups, total, stats, missingCount, onCollection, onProgress, onJournal, finished, onMissing, onSettings, sync, rail, onToggle, playing }) {
  const drag = useReorder({ buzz, lift: (key) => (filter.includes(key) && view === "collection" ? {} : { background: T.surfaceContainerHighest }), onDrop: (key, to, keys) => onOrder(key, moveKey(keys, key, to)) });
  const [consolesOpen, foldConsoles] = useFold("consoles");
  const move = (...props) => props.map((p) => `${p} ${FOLD_MS}ms ${EASE}`).join(", ");
  const fade = { opacity: rail ? 0 : 1, transition: `opacity ${rail ? 120 : FOLD_MS}ms ease` };
  const inCollection = view === "collection";
  const ON = "rgba(255,255,255,0.14)"; // le même fond que l'onglet choisi sur téléphone
  // mark : icône ou pastille de console, toutes centrées sur le même axe. big : une page
  const item = ({ key, mark, label, n, on, go, menu, big }) => (
    <button
      key={key}
      data-goal={key === "j" ? "journal" : undefined}
      onClick={go}
      onContextMenu={menu}
      aria-current={on ? "page" : undefined}
      aria-label={rail ? label : undefined}
      title={rail ? (n !== null && n !== undefined ? `${label} · ${n}` : label) : undefined}
      className="side-item w-full shrink-0 flex items-center text-left"
      style={{ height: big ? 40 : 32, gap: 11, padding: "0 12px", overflow: "hidden", borderRadius: big ? 12 : 10, fontSize: big ? 15 : 14, fontWeight: on ? 650 : big ? 550 : 500, background: on ? ON : undefined, color: on ? "#fff" : "rgba(255,255,255,0.78)", transition: "background-color 140ms ease" }}
    >
      <span className="shrink-0 flex items-center justify-center" style={{ width: 20, height: 20 }}>{mark}</span>
      <span className="flex-1 min-w-0" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: menu && !rail ? "ellipsis" : "clip", ...fade }}>{label}</span>
      {n !== null && n !== undefined && <span className="shrink-0" style={{ fontSize: 12, fontVariantNumeric: "tabular-nums", ...fade, opacity: rail ? 0 : 0.6 }}>{n}</span>}
    </button>
  );
  const page = (key, Icon, label, n, on, go) => item({ key, label, n, on, go, big: true, mark: <Icon size={21} color={on ? "#fff" : "rgba(255,255,255,0.78)"} /> });
  const all = inCollection && !filter.length && !status && !overview;
  const consoles = !rail && consolesOpen;
  const head = { height: 30, padding: "0 12px", fontSize: 13, fontWeight: 650, color: "rgba(255,255,255,0.6)" };
  const finishedCount = (statusCounts.find(([st]) => st === "done") || [0, 0])[1];
  const logoLeft = rail ? "9px" : "max(11px, env(titlebar-area-x, 0px) - 10px)";
  return (
    <aside
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col"
      style={{ width: rail ? RAIL_W : SIDEBAR_W, boxSizing: "border-box", padding: "0 10px 12px", gap: 2, overflow: "hidden", contain: "layout paint", transition: move("width"), background: `linear-gradient(90deg, ${glass(T.surface, 0.42)}, ${glass(T.surface, 0)})` }}
    >
      <div className="titlebar shrink-0" style={{ position: "relative", height: rail ? "max(100px, env(titlebar-area-height, 0px) + 84px)" : "64px", transition: move("height") }}>
        <img src={LOGO_DATA_URI} alt="Rota" width={26} height={26} draggable={false} style={{ position: "absolute", left: logoLeft, top: rail ? "max(17px, env(titlebar-area-height, 0px) + 4px)" : "23px", borderRadius: 7, transition: move("left", "top") }} />
        <span aria-hidden="true" style={{ position: "absolute", left: `calc(${logoLeft} + 37px)`, top: 23, fontSize: 18, lineHeight: "26px", fontWeight: 750, letterSpacing: "-0.3px", ...fade }}>Rota</span>
        <button
          onClick={onToggle}
          aria-label={rail ? "Déplier la barre latérale" : "Replier la barre latérale"}
          aria-expanded={!rail}
          title={`${rail ? "Déplier" : "Replier"} (${CMD}B)`}
          className="side-item flex items-center justify-center"
          style={{ position: "absolute", right: rail ? 5 : 0, top: rail ? "max(56px, env(titlebar-area-height, 0px) + 40px)" : "19px", width: 34, height: 34, borderRadius: 10, color: "rgba(255,255,255,0.6)", transition: move("right", "top") }}
        >
          {rail ? <PanelOpen size={20} /> : <PanelClose size={20} />}
        </button>
      </div>
      {/* Fenêtre basse : le menu défile, le jeu en cours et les Paramètres restent en bas */}
      <div className="no-scrollbar flex-1 flex flex-col" style={{ minHeight: 0, gap: 2, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain" }}>
        {page("c", Library, "Collection", total, all, () => onCollection(null))}
        {page("p", ListChecks, "Progression", stats.totalGames ? `${stats.pct} %` : null, view === "home", onProgress)}
        {page("j", Trophy, "Journal", finished || null, view === "journal", onJournal)}
        {total > 0 && page("r", Dices, "Je joue à quoi ?", null, false, onPick)}
        {missingCount > 0 && page("m", ShoppingBag, "Il me manque", missingCount, false, onMissing)}
        {rail && total > 0 && page("a", ProgressPie, "Avancement", null, inCollection && overview, onAll)}
        {!rail && groups.length > 0 && (
          <button onClick={foldConsoles} aria-expanded={consolesOpen} aria-label={`${consolesOpen ? "Replier" : "Déplier"} les consoles`} className="side-item shrink-0 flex items-center" style={{ ...head, marginTop: 16, gap: 4, borderRadius: 10, animation: "homeIn 200ms ease" }}>
            Consoles
            <Chevron open={consolesOpen} size={17} />
          </button>
        )}
        <div ref={drag.ref} className="shrink-0 flex flex-col" style={{ gap: consoles ? 1 : 0 }}>
          {groups.map(([name, n]) => {
            const on = inCollection && filter.includes(name);
            return (
              <div key={name} {...(consoles && name !== BUY && !choicesFor(name) ? { "data-order": name, onPointerDown: (e) => drag.onDown(e, name) } : null)} style={{ borderRadius: 10 }}>
                {/* Section repliée : la console choisie reste visible */}
                <Collapse open={consoles || (on && !rail)} ms={FOLD_MS}>
                  {item({ key: name, label: name, n, on, go: () => onCollection(name), menu: (e) => onConsoleMenu(e, name), mark: name === BUY ? <ShoppingBag size={16} color={filterColor(name).bg} /> : <ConsoleBar name={name} /> })}
                </Collapse>
              </div>
            );
          })}
        </div>
        {!rail && total > 0 && (
          <div className="shrink-0" style={{ marginTop: 14, animation: "homeIn 200ms ease" }}>
            <button onClick={onAll} aria-label="Avancement" title="Voir tous tes jeux par avancement" aria-current={inCollection && overview && !status ? "page" : undefined} className="side-item w-full text-left" style={{ borderRadius: 10, paddingBottom: 10 }}>
              <span className="flex items-center" style={head}>
                <span className="flex-1">Avancement</span>
                <span style={{ fontSize: 12, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{finishedCount} sur {total}</span>
              </span>
              <span className="block" style={{ padding: "0 12px" }}>
                <SegBar games={statusCounts.flatMap(([st, n]) => Array.from({ length: n }, () => ({ status: st })))} T={T} height={5} />
              </span>
            </button>
            <div className="flex" style={{ gap: 2, padding: "0 4px" }}>
              {statusCounts.map(([st, n]) => {
                const on = inCollection && status === st;
                return (
                  <button key={st} onClick={() => onStatus(on ? null : st)} aria-pressed={on} aria-label={`${STATUS_LABEL[st]} : ${n}`} title={STATUS_LABEL[st]} className="side-item flex-1 min-w-0 flex flex-col items-center justify-center" style={{ height: 50, gap: 4, borderRadius: 12, background: on ? ON : undefined, color: on ? "#fff" : "rgba(255,255,255,0.78)", fontSize: 12, lineHeight: "14px", fontWeight: on ? 650 : 500, fontVariantNumeric: "tabular-nums" }}>
                    <StatusMark status={st} T={T} size={18} />
                    {n}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {playing && (
        <button onClick={playing.go} aria-label={`En cours : ${playing.name}`} title={rail ? `En cours : ${playing.name}` : undefined} className="side-item press shrink-0 w-full flex items-center text-left" style={{ height: 70, marginTop: 8, gap: 12, padding: rail ? "0 2px" : "0 8px", overflow: "hidden", borderRadius: 14, background: "rgba(255,255,255,0.08)", transition: `${move("padding")}, transform 120ms ease` }}>
          <span className="shrink-0" style={{ width: 40, borderRadius: 7, boxShadow: "0 4px 12px rgba(0,0,0,0.45)" }}><Cover cover={playing.cover} T={T} radius={7} icon={16} /></span>
          <span className="flex flex-col flex-1" style={{ minWidth: 130, ...fade }}>
            <span style={{ fontSize: 12, lineHeight: "16px", fontWeight: 600, color: PLAYING }}>En cours</span>
            <span style={{ fontSize: 13.5, lineHeight: "17px", fontWeight: 600, color: "#fff", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{playing.name}</span>
          </span>
        </button>
      )}
      <div className="shrink-0" style={{ position: "relative", marginTop: 4 }}>
        {page("s", Settings, "Paramètres", null, view === "settings", onSettings)}
        {sync && <span title={sync} role="status" aria-label={sync} style={{ position: "absolute", right: 14, top: 16, width: 8, height: 8, borderRadius: 4, pointerEvents: "none", background: sync === "Synchronisé" ? T.success : PLAYING, ...fade }} />}
      </div>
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
          { key: "journal", label: "Journal", Icon: Trophy },
        ].map(({ key, label, Icon }) => {
          const on = tab === key;
          return (
            <button
              key={key}
              data-goal={key}
              onClick={() => onTab(key)}
              aria-current={on ? "page" : undefined}
              aria-label={label}
              className="m3-btn morph flex items-center justify-center"
              style={{ height: 48, minWidth: 56, gap: 8, padding: on ? "0 18px 0 16px" : 0, borderRadius: 24, fontSize: 14, fontWeight: 600, background: on ? "rgba(255,255,255,0.13)" : "transparent", color: on ? T.onSurface : T.onSurfaceVariant }}
            >
              <Icon size={on ? 20 : 22} />
              {on && <span style={{ animation: "homeIn 140ms ease" }}>{label}</span>}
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
          style={{ width: NAV_H, height: NAV_H, borderRadius: NAV_H / 2, pointerEvents: "auto", background: T.primary, color: T.onPrimary, boxShadow: "0 6px 20px rgba(0,0,0,0.45)", animation: `fabIn 240ms ${SPRING}` }}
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
      style={{ width: desktop ? 34 : size, height: desktop ? 34 : size, borderRadius: desktop ? SHAPE.mac : 999, color: T.onSurfaceVariant }}
    >
      {children}
    </button>
  );
}

export default function App() {
  const [franchises, setFranchises] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [newGameInputs, setNewGameInputs] = useState({});
  const [newGameCategory, setNewGameCategory] = useState({});
  const [newGameLink, setNewGameLink] = useState({});
  const [newGamePlatform, setNewGamePlatform] = useState({});
  const [hideCompleted, setHideCompleted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dq = useDeferredValue(searchQuery);
  const [sheet, setSheet] = useState(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState(null);
  const [accentKey, setAccentKey] = useState(START_ACCENT);
  const [view, setView] = useState("collection");
  const [tab, setTab] = useState("collection");
  const [collection, setCollection] = useState([]);
  const [collectionLoaded, setCollectionLoaded] = useState(false);
  const [collectionQuery, setCollectionQuery] = useState("");
  const [collectionFilter, setCollectionFilter] = useState(NONE);
  const [collectionSort, setCollectionSort] = useState("az");
  const [collectionFormat, setCollectionFormat] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [observing, setObserving] = useState(false); // mode observation
  const [shelfStyle, setShelfStyle] = useState("plain");
  const [leftDone, setLeftDone] = useState(null); // retiré du Journal, encore terminé ailleurs
  const [wall, setWall] = useState(null); // { year, items }
  const [nowBack, setNowBack] = useState(true); // jaquette du jeu en cours en fond
  const [tooMany, setTooMany] = useState(true); // prévenir à partir de 4 jeux en cours
  const [nowName, setNowName] = useState(null); // le dernier jeu commencé
  const [fly, setFly] = useState(null);
  const [trophy, setTrophy] = useState(null); // { key, title, name, sub, platinum }
  const [collectionStatus, setCollectionStatus] = useState(null);
  const [byStatus, setByStatus] = useState(false); // la page Avancement
  const [playPicker, setPlayPicker] = useState(false);
  const [collectionSheet, setCollectionSheet] = useState(null);
  const [collectionLayout, setCollectionLayout] = useState("grid");
  const [showMissing, setShowMissing] = useState(false);
  const [series, setSeries] = useState(null); // licence proposée depuis la collection
  const coverSearch = useRef(false);
  const coverSearched = useRef(new Set()); // noms déjà cherchés depuis l'ouverture
  const [syncToken, setSyncToken] = useState("");
  const [syncInput, setSyncInput] = useState("");
  const [syncStatus, setSyncStatus] = useState({ busy: false, error: null, at: null });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [justAddedGameId, setJustAddedGameId] = useState(null);
  const [sortMode, setSortMode] = useState("manual");
  const [scrolled, setScrolled] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const leaveSheet = useRef(null); // la fiche ouverte : ce qu'elle enregistre en se fermant
  const beforeSheet = useRef(null);
  const [undo, setUndo] = useState(null);
  const [lastBackup, setLastBackup] = useState(null);
  const [backupSnooze, setBackupSnooze] = useState(0);
  const undoTimer = useRef(null);
  const [hapticsOn, setHapticsOn] = useState(true);
  const [backupReminder, setBackupReminder] = useState(true);
  const supports = useSupports();
  const [showSupports, setShowSupports] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [sortSnooze, setSortSnooze] = useState(false);
  const [showAccent, setShowAccent] = useState(false);
  const [openSetting, setOpenSetting] = useState(null);
  const [navDir, setNavDir] = useState("none");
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
  const pageRef = useRef(null);
  // La grille de jaquettes coûte cher à recalculer : elle change d'un coup, puis chaque jaquette glisse à sa place
  const tiles = (view === "collection" && collectionLayout === "grid") || view === "home";
  function toggleRail() {
    store.set("rota-rail", rail ? "0" : "1");
    const change = () => flushSync(() => setRail(!rail));
    if (tiles) flip(pageRef.current, change, { ms: FOLD_MS, ease: EASE });
    else change();
  }

  const T = useMemo(
    () => ({ ...NEUTRAL, ...(desktop && MAC ? MAC_NEUTRAL : null), ...accentOf(accentKey), ...(dynamic ? wallpaper : null) }),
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
  const scrollPos = useRef({});
  const collectionRef = useRef([]);
  const syncRef = useRef({ token: "", state: { gistId: null, base: null }, running: false, again: false, timer: null });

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
  // --- Journal des jeux finis ---
  const [journal, setJournal] = useState([]);
  const journalRef = useRef(journal);
  const [journalQuery, setJournalQuery] = useState("");
  const [journalPick, setJournalPick] = useState(null); // une année, l'identifiant d'une liste, ou null : l'année en cours
  const [journalOldest, setJournalOldest] = useState(false); // les plus anciens d'abord
  const [journalLayout, setJournalLayout] = useState(null); // tant qu'on n'a rien choisi : comme Collection
  const [journalSort, setJournalSort] = useState("date");
  const [journalSel, setJournalSel] = useState(null); // les jeux choisis pour les retirer d'un coup, null hors sélection
  useEffect(() => setJournalSel(null), [view, journalPick]);
  const [journalFilter, setJournalFilter] = useState(NONE);
  const [journalFormat, setJournalFormat] = useState(null);
  const [journalStatus, setJournalStatus] = useState(null);
  const [journalFilters, setJournalFilters] = useState(null); // la fenêtre de tri : « year » ou « list »
  function clearJournal() {
    setJournalFilter(NONE);
    setJournalFormat(null);
    setJournalStatus(null);
  }
  function sortJournal(sort) {
    if (sort === "recent" || sort === "oldest") {
      if ((sort === "oldest") !== journalOldest) toggleSetting("rota-journal-oldest", sort === "oldest", setJournalOldest);
      sort = "date";
    }
    setJournalSort(sort);
    store.set("rota-journal-sort", sort);
  }
  const [lists, setLists] = useState([]);
  const listsRef = useRef(lists);
  const [listSheet, setListSheet] = useState(null);
  function persistLists(next) {
    listsRef.current = next;
    setLists(next);
    store.set("rota-lists", JSON.stringify(next));
    queueSync();
  }
  const [journalSheet, setJournalSheet] = useState(null);
  function persistJournal(next) {
    if (next === journalRef.current) return;
    journalRef.current = next;
    setJournal(next);
    store.set("rota-journal", JSON.stringify(next));
    queueSync();
  }
  // Un geste sur un jeu : la boîte part de la jaquette qu'on vient de toucher
  const touched = useRef(null);
  const started = useRef(null);
  useEffect(() => {
    const f = (e) => {
      const tile = e.target.closest && e.target.closest(".tile, .spine, [data-order], [data-entry], [data-case]");
      const pic = tile && (tile.querySelector(".cover, [data-case-box]") || tile);
      touched.current = pic ? { rect: pic.getBoundingClientRect(), at: Date.now() } : null;
    };
    window.addEventListener("pointerdown", f, true);
    return () => window.removeEventListener("pointerdown", f, true);
  }, []);
  function celebrateGame(entry) {
    const near = touched.current && Date.now() - touched.current.at < 2500 ? touched.current.rect : null;
    const [w, h] = [96, 128];
    const from = near && near.width ? near : { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h };
    const n = journalRef.current.filter((e) => yearOf(e) === new Date().getFullYear()).length;
    setTrophy({ key: uid(), title: "Trophée débloqué", name: entry.name, sub: n ? `${n === 1 ? "1er" : `${n}e`} jeu fini en ${new Date().getFullYear()}` : null });
    setFly({ key: uid(), from, cover: boxCover(entry.cover, entry.console, entry.name), wide: isCart(entry.console), color: (consoleColor(entry.console) || { bg: T.primary }).bg });
  }
  // --- Collection, Progression, Journal et listes : un seul état, lu et écrit ensemble (voir mirror.js) ---
  const readAll = () => ({ licences: franchisesRef.current, collection: collectionRef.current, lists: listsRef.current, journal: journalRef.current });
  function writeAll(w) {
    if (w.licences !== franchisesRef.current) persist(w.licences);
    if (w.collection !== collectionRef.current) persistCollection(w.collection);
    if (w.lists !== listsRef.current) persistLists(w.lists);
    if (w.journal !== journalRef.current) persistJournal(w.journal);
  }
  // « Annuler » remet tout comme avant, partout
  const backTo = (w) => () => writeAll(w);
  const mirrorOptions = () => ({
    // Les liens déjà calculés pour l'écran servent encore si rien n'a bougé depuis
    linked: franchisesRef.current === franchises && collectionRef.current === collection ? links.linked : undefined,
    mark: withStatus,
    coverOf: licenceCover,
  });
  // changes : [[{ own } ou { game } ou { name }, avancement]]
  function changeStatuses(changes) {
    const before = readAll();
    const { world, moves } = setStatuses(before, changes, mirrorOptions());
    writeAll(world);
    const only = (st) => {
      const list = moves.filter((m) => m.status === st);
      return list.length === 1 ? list[0] : null;
    };
    const finished = only("done");
    const begun = only("playing");
    if (finished) celebrateGame(finished);
    if (begun) {
      setNowName(begun.name);
      store.set("rota-now", begun.name);
      // Finir un jeu lance parfois le suivant de la licence : ça n'en fait pas un de plus
      if (!finished) started.current = before;
    }
    const full = before.licences.some((f) => celebrateIfDone(before.licences, world.licences, f.id));
    return { before, full };
  }
  // Ce qui arrive (ajout, achat, fichier) prend l'avancement déjà connu ailleurs. only : ces jeux de la collection
  function settleAll(only) {
    const { world, fixed } = settle(readAll(), mirrorOptions(), only);
    if (fixed) writeAll(world);
    return fixed;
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
    const todo = collectionRef.current.filter((g) => (!g.cover || g.cover === "?") && !coverSearched.current.has(g.name));
    if (!todo.length) return;
    coverSearch.current = true;
    let found = new Map();
    // Enregistre au fur et à mesure : fermer l'app en route ne perd rien
    const flush = () => {
      const list = collectionRef.current;
      const next = list.map((g) => {
        const hit = found.get(g.id);
        return hit && (!g.cover || g.cover === "?") && g.name === hit[0] && g.cover !== hit[1] ? { ...g, cover: hit[1] } : g;
      });
      found = new Map();
      if (next.some((g, i) => g !== list[i])) persistCollection(next);
    };
    const words = (t) => searchForms(t).digits.split(" ").filter((w) => !["the", "of", "and", "a"].includes(w));
    let misses = 0;
    let done = 0;
    for (const g of todo) {
      if (todo.length > 3) setSearching({ done, total: todo.length });
      try {
        found.set(g.id, [g.name, (await findCover(g.name, words)) || "?"]);
        coverSearched.current.add(g.name);
        misses = 0;
      } catch (e) {
        if (navigator.onLine === false || ++misses >= 3) break; // hors connexion : nouvel essai plus tard
      }
      done++;
      if (found.size >= 10) flush();
    }
    setSearching(null);
    coverSearch.current = false;
    flush();
    if (misses) setTimeout(findMissingCovers, 60000);
  }

  useEffect(() => {
    if (!collectionLoaded || !collection.length) return;
    const go = async () => {
      await loadCovers(collectionRef.current.map(picOf));
      findMissingCovers();
    };
    const t = setTimeout(go, 150);
    const back = () => !document.hidden && go();
    window.addEventListener("online", go);
    document.addEventListener("visibilitychange", back);
    return () => {
      clearTimeout(t);
      window.removeEventListener("online", go);
      document.removeEventListener("visibilitychange", back);
    };
  }, [collection, collectionLoaded]);

  // --- Jaquettes des licences : celles de la collection, sinon cherchées à part et gardées sur cet appareil ---
  const [licCovers, setLicCovers] = useState({}); // id du jeu -> [nom cherché, jaquette, 1 si choisie à la main]
  const licCoversRef = useRef(licCovers);
  const linksRef = useRef({ covers: new Map() });
  const licSearch = useRef({ busy: false, seen: new Set() });
  function saveLicCovers(change) {
    licCoversRef.current = { ...licCoversRef.current, ...change };
    setLicCovers(licCoversRef.current);
    store.set("rota-licence-covers", JSON.stringify(licCoversRef.current));
  }
  const searchName = (f, g) => (normalizeCategory(g.category) === "jeux" ? fullName(f.name, g.name) : g.name);
  function licenceCover(f, g) {
    const own = licCovers[g.id];
    if (own && own[2]) return own[1];
    return links.covers.get(g.id) || (own && own[0] === searchName(f, g) && !noCover(own[1]) ? own[1] : undefined);
  }
  // Celle qu'on montre : la boîte, si le jeu de la collection est sur DS ou 3DS
  function licencePic(f, g) {
    const cover = licenceCover(f, g);
    const twin = links.twins.get(g.id);
    return twin && twin.cover === cover ? picOf(twin) : cover;
  }
  async function findLicenceCovers() {
    const run = licSearch.current;
    if (run.busy) return;
    run.busy = true;
    const words = (t) => searchForms(t).digits.split(" ").filter((w) => !["the", "of", "and", "a"].includes(w));
    let misses = 0;
    let found = {};
    const flush = () => {
      if (Object.keys(found).length) saveLicCovers(found);
      found = {};
    };
    const next = () => {
      for (const f of franchisesRef.current) {
        for (const g of f.games) {
          const known = licCoversRef.current[g.id] || found[g.id];
          const name = searchName(f, g);
          if ((known && (known[2] || (known[0] === name && known[1] !== "?"))) || linksRef.current.covers.has(g.id) || run.seen.has(name)) continue;
          return [g, name];
        }
      }
      return null;
    };
    for (let todo = next(); todo && misses < 3 && navigator.onLine !== false; todo = next()) {
      const [g, name] = todo;
      const kind = { lecture: "book", visionnage: "film" }[normalizeCategory(g.category)];
      try {
        const ref = (await findCover(name, words, kind)) || (name !== g.name && (await findCover(g.name, words, kind))) || "?";
        found[g.id] = [name, ref];
        // Le même jeu dans deux licences : une seule recherche
        franchisesRef.current.forEach((f) => f.games.forEach((x) => x.id !== g.id && !licCoversRef.current[x.id] && searchName(f, x) === name && (found[x.id] = [name, ref])));
        run.seen.add(name);
        misses = 0;
      } catch (e) {
        misses++;
      }
      if (Object.keys(found).length >= 4) flush();
    }
    flush();
    run.busy = false;
    if (misses) setTimeout(findLicenceCovers, 60000);
  }

  // --- Jaquettes du journal : celle notée, sinon celle de la collection, sinon cherchée ---
  const journalBusy = useRef(false);
  async function findJournalCovers() {
    if (journalBusy.current) return;
    journalBusy.current = true;
    const words = (t) => searchForms(t).digits.split(" ").filter((w) => !["the", "of", "and", "a"].includes(w));
    const lacks = (e) => !e.cover && !collectionRef.current.some((g) => keyOf(g.name) === keyOf(e.name) && !noCover(g.cover));
    const next = () => journalRef.current.find(lacks) || listsRef.current.flatMap((l) => l.items).find(lacks);
    let misses = 0;
    for (let e = next(); e && misses < 3 && navigator.onLine !== false; e = next()) {
      try {
        const cover = (await findCover(e.name, words)) || "?";
        const fill = (x) => (!x.cover && keyOf(x.name) === keyOf(e.name) ? { ...x, cover } : x);
        if (journalRef.current.some((x) => fill(x) !== x)) persistJournal(journalRef.current.map(fill));
        if (listsRef.current.some((l) => l.items.some((x) => fill(x) !== x))) persistLists(listsRef.current.map((l) => ({ ...l, items: l.items.map(fill) })));
        misses = 0;
      } catch (err) {
        misses++;
      }
    }
    journalBusy.current = false;
    if (misses) setTimeout(findJournalCovers, 60000);
  }
  useEffect(() => {
    if (!collectionLoaded || view !== "journal" || !(journal.length || lists.length)) return;
    loadCovers([...journal, ...lists.flatMap((l) => l.items)].map((e) => journalItem(e).cover));
    findJournalCovers();
  }, [journal, lists, collectionLoaded, view]);
  // Le même jeu dans la collection : c'est son avancement qui compte
  const ownedTwin = (x) => {
    const same = collectionRef.current.filter((g) => keyOf(g.name) === keyOf(x.name));
    return same.find((g) => x.console && placesOf(g.console).some((p) => placesOf(x.console).includes(p))) || same[0];
  };
  const statusOfItem = (x) => {
    const w = readAll();
    return statusOfName(w, itemMap, x.name) || x.status || "todo";
  };
  // La jaquette de Collection d'abord : la changer là-bas la change ici
  const coverOfItem = (x) => {
    const own = (itemMap.ownByKey.get(keyOf(x.name)) || []).map((id) => itemMap.own.get(id).c).find((g) => !noCover(g.cover));
    return own ? own.cover : noCover(x.cover) ? undefined : x.cover;
  };
  // Un jeu du Journal tel qu'on le montre : la jaquette de sa boîte, et ce que Collection sait de lui
  const journalItem = (x) => {
    const same = (itemMap.ownByKey.get(keyOf(x.name)) || []).map((id) => itemMap.own.get(id).c);
    const own = same.find((g) => x.console && placesOf(g.console).some((p) => placesOf(x.console).includes(p))) || same[0];
    const cons = x.console || (own && own.console) || "";
    const twin = own && own.console === cons && !noCover(own.cover);
    return { ...x, console: cons, cover: twin ? picOf(own) : boxCover(coverOfItem(x), cons, x.name), ...(own && own.format ? { format: own.format } : {}), ...(own && own.want ? { want: own.want } : {}) };
  };
  function toggleListItem(id, x) {
    changeStatuses([[{ name: x.name, console: x.console }, nextOf(statusOfItem(x))]]);
    buzz("light");
  }
  function saveList({ id, name }) {
    if (id) persistLists(withListName(listsRef.current, id, name));
    else {
      const [next, made] = withList(listsRef.current, name);
      persistLists(next);
      setJournalPick(made);
      setJournalQuery("");
      window.scrollTo(0, 0);
    }
    setListSheet(null);
  }
  function deleteList(id) {
    const before = listsRef.current;
    const gone = before.find((l) => l.id === id);
    if (!gone) return;
    persistLists(before.filter((l) => l.id !== id));
    if (journalPick === id) setJournalPick(null);
    offerUndo(() => persistLists(before), `Liste « ${gone.name} » supprimée`);
    setListSheet(null);
  }
  function orderLists(ids) {
    const before = listsRef.current;
    persistLists(ids.map((id) => before.find((l) => l.id === id)).filter(Boolean));
    offerUndo(() => persistLists(before), "Ordre des listes changé");
  }
  // ids : les jeux de l'année tels qu'affichés, dans leur nouvel ordre
  function orderYear(id, ids) {
    const before = journalRef.current;
    persistJournal(withPlace(before, id, journalOldest ? ids : [...ids].reverse()));
    offerUndo(() => persistJournal(before), "Ordre des jeux changé");
  }
  function orderListItems(id, ids) {
    const before = listsRef.current;
    const list = before.find((l) => l.id === id);
    if (!list) return;
    // Avec un filtre, les jeux cachés gardent leur place
    persistLists(withOrder(before, id, reorder(list.items, ids).map((x) => x.id)));
    offerUndo(() => persistLists(before), "Ordre de la liste changé");
  }
  // Ajoute des jeux à une année ou à une liste, et renvoie combien. Fini cette année-là : fini aussi dans Collection et Progression
  function addToJournal({ list, year }, items) {
    const before = readAll();
    const count = () => (list ? (listsRef.current.find((l) => l.id === list) || { items: [] }).items.length : journalRef.current.length);
    const was = count();
    if (list) {
      const map = mapOf(before);
      const next = withItems(listsRef.current, list, items);
      // Un jeu qu'on n'a pas mais qu'on a déjà fini arrive coché
      persistLists(next.map((l) => (l.id !== list ? l : { ...l, items: l.items.map((x) => (x.status ? x : { ...x, status: statusOfName(before, map, x.name) })) })));
    } else {
      persistJournal(withEntries(journalRef.current, items, year));
      markFinished(items.map((x) => x.name), year);
    }
    return { added: count() - was, undo: backTo(before) };
  }
  // Une ligne d'une année passée ne touche pas à un jeu qu'on a relancé depuis
  function markFinished(names, year) {
    const now = readAll();
    const map = mapOf(now);
    const old = year !== new Date().getFullYear();
    const fresh = [...new Map(names.map((n) => [keyOf(n), n])).values()].filter((name) => {
      const others = { ...now, journal: [] };
      const st = statusOfName(others, map, name);
      return st && st !== "done" && (!old || st === "todo");
    });
    if (fresh.length) writeAll(setStatuses(now, fresh.map((name) => [{ name }, "done"]), { ...mirrorOptions(), linked: undefined, log: false }).world);
  }
  function saveJournalSheet({ id, list, names, console: cons, cover, year, keep }) {
    if (id) {
      const before = savedFrom(keep);
      const old = list ? (listsRef.current.find((l) => l.id === list) || { items: [] }).items.find((x) => x.id === id) : journalRef.current.find((x) => x.id === id);
      if (list) persistLists(withItem(listsRef.current, list, id, { name: names[0], console: cons, cover }));
      else {
        persistJournal(withEdit(journalRef.current, id, { name: names[0], console: cons, cover, year }));
        markFinished(names, year);
      }
      // Jaquette choisie ici : la copie de Collection la prend aussi, et tout suit
      const twin = ownedTwin({ name: names[0], console: cons });
      const same = old && keyOf(old.name) === keyOf(names[0]);
      if (twin && same && cover && cover !== coverOfItem(old)) saveGame(twin.id, { name: twin.name, console: twin.console, cover });
      if (keep) return;
      offerUndo(backTo(before), `« ${names[0]} » modifié`);
    } else {
      const { added, undo: back } = addToJournal({ list, year }, names.map((name) => ({ name, console: cons })));
      offerUndo(added ? back : null, added > 1 ? `${added} jeux ajoutés` : added ? `« ${names[0]} » ajouté` : list ? "Déjà dans cette liste" : "Déjà dans cette année");
      setJournalQuery("");
    }
    if (!list) setJournalPick(year === new Date().getFullYear() ? null : year);
    setJournalSheet(null);
  }
  // Nom, console et jaquette d'un jeu de la collection : le Journal, les listes et les licences suivent
  function saveGame(id, change) {
    const { world, games } = editGame(readAll(), id, change, { linked: mirrorOptions().linked, placesOf });
    writeAll(world);
    const own = games.filter((gid) => (licCoversRef.current[gid] || [])[2]);
    if (own.length) saveLicCovers(Object.fromEntries(own.map((gid) => [gid, undefined])));
  }
  // Encore « Terminé » ailleurs sans plus aucune trace au Journal : c'est à toi de dire ce qu'ils deviennent
  const stillDone = (names) => {
    const now = { ...readAll(), journal: [] };
    const map = mapOf(now);
    const here = new Set(journalRef.current.map((x) => keyOf(x.name)));
    return names.filter((name) => !here.has(keyOf(name)) && statusOfName(now, map, name) === "done");
  };
  function removeEntries(ids, list) {
    const before = readAll();
    const from = list ? (before.lists.find((l) => l.id === list) || { items: NONE }).items : before.journal;
    const gone = from.filter((x) => ids.includes(x.id));
    if (!gone.length) return;
    const { cover } = journalItem(gone[gone.length - 1]);
    if (list) persistLists(ids.reduce((all, id) => withoutItem(all, list, id), before.lists));
    else persistJournal(before.journal.filter((x) => !ids.includes(x.id)));
    const label = gone.length > 1 ? `${gone.length} jeux retirés` : `« ${gone[0].name} » retiré`;
    const names = list ? NONE : stillDone([...new Set(gone.map((x) => x.name))]);
    if (names.length) return setLeftDone({ names, gone: gone.length, label, cover, before });
    offerUndo(backTo(before), label);
  }
  function deleteFromJournal(e) {
    setJournalSheet(null);
    removeEntries([e.id], e.list);
  }
  function removeMany(ids, list) {
    setJournalSel(null);
    removeEntries(ids, list);
  }
  // Fermer sans répondre revient au même : rien ne change, et on peut annuler
  function keepDone() {
    if (!leftDone) return;
    offerUndo(backTo(leftDone.before), leftDone.label);
    setLeftDone(null);
  }
  const openedList = lists.find((l) => l.id === journalPick);
  const openAddJournal = () => setJournalSheet({ key: uid(), name: journalQuery.trim(), ...(openedList ? { list: openedList.id, listName: openedList.name } : { year: typeof journalPick === "number" ? journalPick : new Date().getFullYear() }) });
  const editJournal = useMemo(() => (e, list) => setJournalSheet({ ...e, key: e.id, ...(list ? { list } : { year: yearOf(e) }) }), []);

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
    s.running = true;
    const token = s.token;
    setSyncStatus((x) => ({ ...x, busy: true }));
    try {
      const state = await syncOnce({
        token,
        state: s.state,
        merge: mergeSync,
        getLocal: () => ({ licences: franchisesRef.current, collection: collectionRef.current, supports: savedSupports(), journal: journalRef.current, lists: listsRef.current }),
        applyLocal: (d) => {
          if (s.token !== token) return;
          franchisesRef.current = d.licences;
          collectionRef.current = d.collection;
          setFranchises(d.licences);
          setCollection(d.collection);
          if (d.supports) {
            putSupports(d.supports);
            store.set("rota-supports", JSON.stringify(savedSupports()));
          }
          if (d.journal) {
            journalRef.current = d.journal;
            setJournal(d.journal);
            store.set("rota-journal", JSON.stringify(d.journal));
          }
          if (d.lists) {
            listsRef.current = d.lists;
            setLists(d.lists);
            store.set("rota-lists", JSON.stringify(d.lists));
          }
          setUndo(null); // l'annulation remettrait l'état d'avant la synchro
          store.set("licences-data", JSON.stringify(d.licences));
          store.set("rota-collection", JSON.stringify(d.collection));
          settleAll(d.collection.map((g) => g.id)); // deux appareils, deux changements : on finit d'accord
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
      const list = wake(data);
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
      const saved = await store.get("rota-collection-grid");
      const shape = LAYOUTS.find(([, , code]) => code === saved);
      if (shape) setCollectionLayout(shape[0]);
      // Avant la 4.8, l'ordre était de A à Z ou choisi à la main
      const order = (await store.get("rota-collection-sort")) || ((await store.get("rota-collection-manual")) === "1" ? "manual" : "az");
      if (SORTS.some(([k]) => k === order)) setCollectionSort(order);
      if ((await store.get("rota-journal-oldest")) === "1") setJournalOldest(true);
      const [view2, sort2] = [await store.get("rota-journal-layout"), await store.get("rota-journal-sort")];
      if (LAYOUTS.some(([x]) => x === view2)) setJournalLayout(view2);
      if (JOURNAL_SORTS.some(([k]) => k === sort2)) setJournalSort(sort2);
      try {
        const saved = JSON.parse(await store.get("rota-supports"));
        // Avant la 3.12, une simple liste de noms : on garde ceux que l'utilisateur avait ajoutés
        const names = saved ? [] : JSON.parse(await store.get("rota-platforms")) || [];
        const extra = names.filter((n) => typeof n === "string" && !findSupport(n));
        if (saved) {
          putSupports(saved);
          if ((await store.get("rota-two-blues")) !== "1" && withTwoBlues()) {
            putSupports(withTwoBlues());
            store.set("rota-supports", JSON.stringify(savedSupports()));
          }
        }
        store.set("rota-two-blues", "1");
        setSortSnooze((await store.get("rota-sort-later")) === "1");
        if (!saved && extra.length) putSupports(extra.reduce((l, n) => withSupport(n, l), getSupports()));
      } catch (e) {}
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
      try {
        const kept = cleanJournal(JSON.parse(await store.get("rota-journal")));
        if (kept) {
          journalRef.current = kept;
          setJournal(kept);
        }
      } catch (e) {}
      try {
        const kept = cleanLists(JSON.parse(await store.get("rota-lists")));
        if (kept) {
          listsRef.current = kept;
          setLists(kept);
        }
      } catch (e) {}
      let list = cleanCollection(data);
      // Avant la 3.8, une recherche ratée comptait comme « sans jaquette » pour toujours : on les recherche une fois
      if (list.length && (await store.get("rota-covers-again")) !== "1") {
        if (list.some((g) => g.cover === "none")) {
          list = list.map((g) => (g.cover === "none" ? { ...g, cover: "?" } : g));
          store.set("rota-collection", JSON.stringify(list));
        }
        store.set("rota-covers-again", "1");
      }
      collectionRef.current = list;
      setCollection(list);
      try {
        const kept = JSON.parse(await store.get("rota-licence-covers"));
        if (kept && typeof kept === "object") {
          licCoversRef.current = kept;
          setLicCovers(kept);
        }
      } catch (e) {}
      setCollectionLoaded(true);
      const last = await store.get("rota-tab");
      if (last === "home" || last === "journal") {
        setTab(last);
        setView(last);
      }
    })();
    (async () => {
      const v = await store.get("rota-accent");
      if (isAccent(v)) setAccentKey(v);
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
      if ((await store.get("rota-haptics")) === "0") setHapticsOn(false);
      if ((await store.get("rota-observe")) === "1") setObserving(true);
      if ((await store.get("rota-now-back")) === "0") setNowBack(false);
      if ((await store.get("rota-too-many")) === "0") setTooMany(false);
      setNowName(await store.get("rota-now"));
      const decor = await store.get("rota-shelf");
      if (SHELF_LOOKS.some(([k]) => k === decor)) setShelfStyle(decor);
      if ((await store.get("rota-backup-reminder")) === "0") setBackupReminder(false);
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

  useEffect(() => {
    hapticsEnabled = hapticsOn;
  }, [hapticsOn]);

  function toggleSetting(key, value, setter) {
    setter(value);
    store.set(key, value ? "1" : "0");
  }

  // Enregistre les supports ; null : retour à la liste de départ, comme si rien n'avait été changé
  function saveSupports(next) {
    putSupports(next);
    store.set("rota-supports", JSON.stringify(savedSupports() || null));
    queueSync();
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


  // --- Geste retour Android : ferme d'abord ce qui est ouvert, puis revient à l'accueil ---
  const backRef = useRef(null);
  backRef.current = () => {
    if (menu) return setMenu(null), true;
    if (collectionSheet) return closeSheets(), true;
    if (journalSheet) return closeSheets(), true;
    if (listSheet) return setListSheet(null), true;
    if (playPicker) return setPlayPicker(false), true;
    if (showMissing) return setShowMissing(false), true;
    if (showSupports) return setShowSupports(false), true;
    if (showSort) return setShowSort(false), true;
    if (showAccent) return setShowAccent(false), true;
    if (sheet) return closeSheets(), true;
    if (confirmDelete) return setConfirmDelete(null), true;
    if (showOptions) return setShowOptions(false), true;
    if (showFilters) return setShowFilters(false), true;
    if (journalFilters) return setJournalFilters(null), true;
    if (wall) return setWall(null), true;
    if (leftDone) return keepDone(), true;
    if (shutCase()) return true;
    if (journalSel) return setJournalSel(null), true;
    if (view === "settings") {
      if (settingsQuery) return setSettingsQuery(""), true;
      return closeSettings(), true;
    }
    if (view === "collection") {
      // Avancement : un avancement, puis tous, puis Collection
      if (byStatus && !collectionQuery && !collectionFilter.length && !collectionFormat) return collectionStatus ? openStatus(null) : leaveStatuses(), true;
      if (byStatus) return setCollectionQuery(""), setCollectionFilter(NONE), setCollectionFormat(null), true;
      if (collectionQuery || collectionFilter.length || collectionStatus || collectionFormat) return setCollectionQuery(""), setCollectionFilter(NONE), setCollectionStatus(null), setCollectionFormat(null), true;
      return false;
    }
    if (view === "journal") {
      if (journalQuery) return setJournalQuery(""), true;
      if (journalFilter.length || journalFormat || journalStatus) return clearJournal(), true;
      if (journalPick) return setJournalPick(null), true;
      return false;
    }
    if (searchQuery) return setSearchQuery(""), true;
    if (selectedFid && page) return closeLicence(), true;
    return false;
  };
  useEffect(() => onBackButton(() => backRef.current()), []);

  useLayoutEffect(() => {
    window.scrollTo(0, view === "settings" ? 0 : scrollPos.current[view] || 0);
  }, [view]);
  const homeScroll = useRef(0);
  const firstPage = useRef(true);
  useLayoutEffect(() => {
    if (firstPage.current) return void (firstPage.current = false);
    if (view === "home") window.scrollTo(0, selectedFid ? 0 : homeScroll.current);
  }, [selectedFid]);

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
      if (key === "home" && page) return closeLicence();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (key !== view) scrollPos.current[view] = view === "home" && page ? homeScroll.current : window.scrollY;
    setSelectedFid(null);
    setNavDir("none");
    setTab(key);
    setView(key);
    store.set("rota-tab", key);
  }

  // Rappuyer sur Collection sort de la page Avancement
  const goTab = (key) => (key === "collection" && view === key && byStatus ? leaveStatuses() : openTab(key));

  // --- Clic droit ---
  const [menu, setMenu] = useState(null);
  const [settingsQuery, setSettingsQuery] = useState("");
  const [dropping, setDropping] = useState(false);
  function openMenu(e, items) {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY, items });
  }
  function setStatus(fid, gid, status) {
    changeStatuses([[{ game: gid }, status]]);
  }
  function menuGame(e, fid, g) {
    openMenu(e, [
      ...STATUSES.map((st) => ({ label: STATUS_LABEL[st], on: g.status === st, go: () => setStatus(fid, g.id, st) })),
      "-",
      ...(g.link ? [{ label: "Ouvrir le lien", go: () => openLink(g.link) }] : []),
      { label: "Modifier…", go: () => openEditGame(fid, g) },
      "-",
      { label: "Supprimer…", danger: true, go: () => setConfirmDelete({ type: "game", franchiseId: fid, gameId: g.id, label: g.name }) },
    ]);
  }
  function menuFranchise(e, f) {
    openMenu(e, [
      { label: "Modifier…", go: () => openRename(f) },
      "-",
      { label: "Supprimer…", danger: true, go: () => setConfirmDelete({ type: "franchise", franchiseId: f.id, label: f.name }) },
    ]);
  }
  function setToBuy(g, want) {
    const before = collectionRef.current;
    // Changer le format d'un jeu qu'on n'a pas encore : les deux formats restent les mêmes
    persistCollection(before.map((c) => (c.id === g.id ? { ...c, want, format: want && notOwned(c) ? want : c.format } : c)));
    offerUndo(() => persistCollection(before), want ? `« ${g.name} » : à acheter en ${lower(want)}` : `« ${g.name} » n'est plus à acheter`);
  }
  // Jeux « PS4/PS5 » rangés. picks : jeu -> console choisie
  function sortGames(picks) {
    const all = readAll();
    // Le Journal et les listes prennent la même console
    writeAll([...picks].reduce((w, [id, cons]) => {
      const g = w.collection.find((x) => x.id === id);
      return g ? editGame(w, id, { name: g.name, console: cons, cover: g.cover }, { linked: NO_LINKS, placesOf }).world : w;
    }, all));
    setShowSort(false);
    offerUndo(backTo(all), picks.size > 1 ? `${picks.size} jeux rangés` : "1 jeu rangé");
  }
  function sortLater() {
    setSortSnooze(true);
    store.set("rota-sort-later", "1");
  }
  // Montre ou cache une console dans le menu de Collection
  function setInMenu(family, on) {
    const before = savedSupports() || null;
    saveSupports(withMenu(family, on, consoleGroup));
    if (!on) setCollectionFilter((was) => was.filter((x) => x !== family));
    return before;
  }
  // Console glissée. order : les consoles du menu, dans leur nouvel ordre
  function orderConsoles(family, order) {
    const before = savedSupports() || null;
    saveSupports(withFamilyMoved(family, order, consoleGroup));
    offerUndo(() => saveSupports(before), "Ordre des consoles changé");
  }
  function menuConsole(e, family) {
    if (choicesFor(family)) return openMenu(e, [{ label: "Ranger ces jeux…", go: () => setShowSort(true) }]);
    const mine = supports.filter((x) => consoleGroup(x.name) === family);
    if (!mine.length) return;
    openMenu(e, [
      { label: "Assembler avec…", go: () => setShowSupports(mine[0].id) },
      ...(mine.length > 1
        ? [
            {
              label: `Séparer ${mine.map((x) => x.name).join(" et ")}`,
              go: () => {
                const before = savedSupports() || null;
                saveSupports(withApart(mine[0].id));
                offerUndo(() => saveSupports(before), `${mine.map((x) => x.name).join(" et ")} séparées`);
              },
            },
          ]
        : []),
      {
        label: "Masquer du menu",
        go: () => {
          const before = setInMenu(family, false);
          offerUndo(() => saveSupports(before), `« ${family} » masqué du menu`);
        },
      },
      { label: "Supports et couleurs…", go: () => setShowSupports(mine[0].id) },
    ]);
  }
  const tileMenuRef = useRef(null);
  tileMenuRef.current = (e, g) => {
    if (!desktop) return;
    openMenu(e, [
      ...STATUSES.map((st) => ({ label: STATUS_LABEL[st], on: links.statuses.get(g.id) === st, go: () => setOwnedStatus(g.id, st) })),
      "-",
      { label: "Modifier…", go: () => setCollectionSheet({ ...g, key: g.id }) },
      ...FORMATS.map((x) => ({ label: x, on: g.format === x && !notOwned(g), go: () => persistCollection(collectionRef.current.map((c) => (c.id === g.id ? { ...c, format: x, want: c.want === x ? undefined : c.want } : c))) })),
      "-",
      ...FORMATS.map((x) => ({ label: `À acheter en ${lower(x)}`, on: g.want === x, go: () => setToBuy(g, g.want === x ? undefined : x) })),
      "-",
      { label: "Copier le nom", go: () => navigator.clipboard && navigator.clipboard.writeText(g.name).catch(() => {}) },
      "-",
      { label: "Supprimer", danger: true, go: () => deleteFromCollection(g) },
    ]);
  };
  // Statut d'un jeu de la collection : passe aussi à la licence quand un seul jeu y correspond
  function setOwnedStatus(id, status) {
    if (links.statuses.get(id) !== status) changeStatuses([[{ own: id }, status]]);
  }
  function openPicker() {
    if (!collectionRef.current.length) return;
    buzz("light");
    setPlayPicker(true);
  }
  // Un avancement montre tous ses jeux, quelle que soit la console choisie avant. On peut ensuite préciser une console
  function filterStatus(st) {
    setCollectionStatus(st);
    if (st) setCollectionFilter(NONE);
    toTop();
  }
  // Avancement : tous les jeux, rangés par avancement
  function openStatuses() {
    setByStatus(true);
    setCollectionStatus(null);
    toTop();
  }
  function leaveStatuses() {
    setByStatus(false);
    setCollectionStatus(null);
    toTop();
  }
  // Depuis la page Avancement, la console choisie reste
  function openStatus(st) {
    setCollectionStatus(st);
    toTop();
  }
  // Une autre liste s'affiche : on la prend du début, même en venant d'une autre page
  function toTop() {
    scrollPos.current.collection = 0;
    if (view === "collection") window.scrollTo(0, 0);
  }
  function changeOwned(g, status, message) {
    const before = readAll();
    setOwnedStatus(g.id, status);
    offerUndo(backTo(before), message);
  }
  const toggleDoneRef = useRef(null);
  const tapsRef = useRef(null);
  toggleDoneRef.current = (g) => {
    const next = nextOf(links.statuses.get(g.id) || "todo");
    // Plusieurs appuis de suite sur le même jeu : « Annuler » revient avant le premier
    const same = tapsRef.current && tapsRef.current.id === g.id && Date.now() - tapsRef.current.at < 4500;
    const taps = (tapsRef.current = { ...(same ? tapsRef.current : { id: g.id, before: readAll() }), at: Date.now() });
    setOwnedStatus(g.id, next);
    // Avec un filtre actif le jeu va quitter l'écran : on laisse de quoi revenir en arrière
    if (byStatus || (collectionStatus && next !== collectionStatus)) {
      offerUndo(() => {
        tapsRef.current = null;
        writeAll(taps.before);
      }, `« ${g.name} » : ${lower(STATUS_LABEL[next])}`);
    } else if (collectionStatus) setUndo(null);
    buzz("light");
  };
  const toggleDone = useMemo(() => (g) => toggleDoneRef.current(g), []);
  const openTileMenu = useMemo(() => (e, g) => tileMenuRef.current(e, g), []);

  // Déposer une sauvegarde dans la fenêtre l'importe
  const dropRef = useRef(null);
  dropRef.current = importFiles;
  useEffect(() => {
    if (!desktop) return;
    const files = (e) => e.dataTransfer && [...e.dataTransfer.types].includes("Files");
    const over = (e) => {
      if (!files(e)) return;
      e.preventDefault();
      setDropping(true);
    };
    const leave = (e) => !e.relatedTarget && setDropping(false);
    const drop = (e) => {
      if (!files(e)) return;
      e.preventDefault();
      setDropping(false);
      dropRef.current([...e.dataTransfer.files]);
    };
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("drop", drop);
    };
  }, [desktop]);

  // --- Raccourcis clavier (⌘ sur Mac, Ctrl ailleurs) ---
  const keysRef = useRef(null);
  keysRef.current = (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName || "");
    const modal = showSupports || showSort || showAccent || sheet || collectionSheet || journalSheet || listSheet || playPicker || showMissing || showOptions || showFilters || wall || leftDone || confirmDelete;
    if (e.key === "Escape") {
      if (backRef.current && backRef.current()) e.preventDefault();
      return;
    }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && view === "home" && page && !modal && !menu && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const all = activeFranchises;
      const next = all[all.findIndex((f) => f.id === page.id) + (e.key === "ArrowRight" ? 1 : -1)];
      if (next) e.preventDefault(), setSelectedFid(next.id);
      return;
    }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && heroItems.length > 1 && heroShown && !page && !modal && !menu && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && window.scrollY < 480) {
      const at = heroItems.findIndex((x) => x.id === heroShown.id) + (e.key === "ArrowRight" ? 1 : -1);
      e.preventDefault();
      setHeroId(heroItems[(at + heroItems.length) % heroItems.length].id);
      return;
    }
    if (!(MAC ? e.metaKey : e.ctrlKey) || e.altKey || e.shiftKey) return;
    const k = e.key.toLowerCase();
    if (k === "z" && (typing || !undo || !undo.restore || undo.action)) return;
    const run = {
      f: () => {
        const el = document.querySelector("[data-search]");
        if (el) el.focus(), el.select();
      },
      n: () => (view === "journal" ? openAddJournal() : view !== "home" ? openAddSheet() : page ? openAddGame(page.id) : openNewFranchise()),
      1: () => goTab("collection"),
      2: () => openTab("home"),
      3: () => openTab("journal"),
      j: openPicker,
      ",": openSettings,
      b: toggleRail,
      z: doUndo,
      s: handleExport,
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
  function saveCollectionSheet({ id, from, names, console: cons, format, note, cover, status, want, bought, keep }) {
    const before = savedFrom(keep);
    if (id && !collectionRef.current.some((g) => g.id === id)) return setCollectionSheet(null); // supprimé entre-temps, par la synchro
    if (id) {
      saveGame(id, { name: names[0], console: cons, cover });
      persistCollection(collectionRef.current.map((g) => (g.id === id ? { ...g, format, note, want } : g)));
      if (status !== links.statuses.get(id)) changeStatuses([[{ own: id, console: cons }, status]]);
      if (keep) return;
      offerUndo(backTo(before), bought ? `« ${names[0]} » : acheté en ${lower(format)}` : `« ${names[0]} » modifié`);
    } else {
      const { list, added, bought: switched, marked } = mergeCollection(before.collection, names.map((name) => ({ name, console: cons, format, want })), true);
      if (added || switched || marked) persistCollection(list);
      // Déjà fini, en cours… dans une licence, une liste, le Journal ou sur une autre console : on le sait tout de suite
      const had = new Set(before.collection.map((g) => g.id));
      if (added) settleAll(list.filter((g) => !had.has(g.id)).map((g) => g.id));
      setCollectionQuery("");
      // Marqué « à acheter » à la main, ou nom trop différent pour être reconnu : on le note sur le jeu
      if (from) {
        const known = ownedCopies(indexCollection(list), from.licence, from.game).length > 0;
        setOwn(from.fid, from.gid, known ? undefined : "yes");
      }
      offerUndo(added || switched || marked ? backTo(before) : null, added > 1 ? `${added} jeux ajoutés` : added ? `« ${names[0]} » ajouté` : switched ? "C'est noté : acheté" : marked ? "Marqué à acheter" : "Déjà dans ta collection");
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

  // La seule console choisie, s'il n'y en a qu'une
  const oneConsole = consolesOf(collectionFilter).length === 1 ? consolesOf(collectionFilter)[0] : null;
  function openAddSheet() {
    setCollectionSheet({ key: uid(), name: collectionQuery.trim(), console: (oneConsole && (findSupport(oneConsole) || {}).name) || "", ...(collectionFilter.includes(BUY) ? { want: "Physique" } : {}) });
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
    const ok = await exportFile("rota-sauvegarde.json", JSON.stringify({ licences: franchisesRef.current, collection: collectionRef.current, supports: savedSupports(), journal: journalRef.current, lists: listsRef.current }, null, 2));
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
    importFiles([...(e.target.files || [])]);
    e.target.value = "";
  }

  // Un ou plusieurs fichiers à la fois, réunis en un seul import
  async function importFiles(files) {
    if (!files.length) return;
    const data = [];
    const incoming = [];
    const images = {};
    const palette = [];
    const finished = [];
    const myLists = [];
    const details = []; // console et statut de jeux déjà dans la collection
    let bad = 0;
    for (const file of files) {
      try {
        const parsed = JSON.parse(await new Response(file).text());
        // Les sauvegardes d'avant la collection sont une simple liste de licences
        const licences = Array.isArray(parsed) ? parsed : (parsed && parsed.licences) || [];
        if (!Array.isArray(licences) || !parsed || typeof parsed !== "object") throw new Error("format inconnu");
        data.push(...wake(licences));
        if (!Array.isArray(parsed)) {
          incoming.push(...cleanCollection(parsed.collection));
          Object.assign(images, parsed.images);
          palette.push(...(cleanSupports(parsed.supports) || []));
          finished.push(...(cleanJournal(parsed.journal) || []));
          myLists.push(...(cleanLists(parsed.lists) || []));
          if (Array.isArray(parsed.details)) details.push(...cleanCollection(parsed.details));
        }
      } catch (err) {
        console.error("Import invalide", err);
        bad++;
      }
    }
    if (bad === files.length) return offerUndo(null, bad > 1 ? "Ces fichiers ne sont pas des sauvegardes Rota" : "Ce fichier n'est pas une sauvegarde Rota");
    const pictures = addCovers(images);
    {
        const beforeCollection = collectionRef.current;
        const merged = mergeCollection(beforeCollection, incoming);
        const fixed = beforeCollection.filter((g, i) => merged.list[i].cover !== g.cover || pictures.has(g.cover)).length;
        const current = franchisesRef.current;
        const existingNames = new Set(current.map((f) => f.name.toLowerCase()));
        const cleaned = data
          .filter((f) => f && f.name && !existingNames.has(String(f.name).toLowerCase()))
          .map((f) => ({
            id: uid(),
            name: String(f.name),
            color: f.color && (f.color === "neutre" || LIC_COLORS.some((c) => c.key === f.color)) ? f.color : undefined,
            games: Array.isArray(f.games)
              ? f.games.map((g) => ({
                  id: uid(),
                  name: g && g.name ? String(g.name) : "Sans titre",
                  status: g && STATUSES.includes(g.status) ? g.status : "todo",
                  category: normalizeCategory(g && g.category),
                  link: normalizeLink(g && g.link),
                  platform: (g && g.platform) || null,
                  note: g && g.note ? String(g.note) : undefined,
                  own: g && (g.own === "yes" || g.own === "no") ? g.own : undefined,
                  doneAt: g && g.status === "done" && Number(g.doneAt) > 0 ? Number(g.doneAt) : undefined,
                }))
              : [],
          }));
        const beforeJournal = journalRef.current;
        const known = new Set(beforeJournal.map((e) => e.id));
        const logged = cleanJournal([...beforeJournal, ...finished]).length - known.size;
        if (logged) persistJournal(cleanJournal([...beforeJournal, ...finished]));
        const beforeLists = listsRef.current;
        let nextLists = beforeLists;
        for (const l of myLists) {
          const mine = nextLists.find((x) => x.id === l.id || x.name.toLowerCase() === l.name.toLowerCase());
          nextLists = mine ? withItems(nextLists, mine.id, l.items) : [...nextLists, l];
        }
        const listed = nextLists.filter((l) => !beforeLists.includes(l)).length;
        if (listed) persistLists(nextLists);
        // Complète sans rien écraser : une console encore floue, un jeu encore « à faire »
        let owned = merged.list;
        let licences = cleaned.length ? [...current, ...cleaned] : current;
        const completed = new Set();
        for (const d of details) {
          for (const g of owned.filter((x) => keyOf(x.name) === keyOf(d.name))) {
            const cons = choicesFor(g.console) && !choicesFor(d.console) && placesOf(g.console).includes(placesOf(d.console)[0]) ? d.console : g.console;
            const status = d.status && (links.statuses.get(g.id) || g.status || "todo") === "todo" ? d.status : undefined;
            if (cons === g.console && !status) continue;
            completed.add(g.id);
            owned = owned.map((x) => (x.id === g.id ? { ...x, console: cons, ...(status ? { status } : {}) } : x));
          }
        }
        if (licences !== current) persist(licences);
        if (merged.added || merged.fixed || merged.marked || merged.bought || completed.size) persistCollection(owned);
        settleAll();
        // Couleurs du fichier : toutes si on n'a rien réglé ici, sinon seulement les supports inconnus
        const beforeSupports = savedSupports() || null;
        const base = beforeSupports ? getSupports() : palette.reduce((l, x) => (findSupport(x.name, l) ? l.map((y) => (y.id === x.id ? x : y)) : l), getSupports());
        const nextSupports = palette.reduce((l, x) => withSupport(x.name, l, x.color), base);
        const tinted = nextSupports.filter((x) => (findSupport(x.name) || {}).color !== x.color || (findSupport(x.name) || {}).menu !== x.menu).length;
        if (tinted) saveSupports(nextSupports);
        const parts = [
          merged.added ? `${merged.added} ${merged.added > 1 ? "jeux" : "jeu"}` : null,
          merged.marked ? `${merged.marked} à acheter` : null,
          merged.bought ? `${merged.bought} ${merged.bought > 1 ? "achetés" : "acheté"}` : null,
          fixed ? `${fixed} ${fixed > 1 ? "jaquettes" : "jaquette"}` : null,
          cleaned.length ? `${cleaned.length} ${cleaned.length > 1 ? "licences" : "licence"}` : null,
          tinted ? `${tinted} ${tinted > 1 ? "supports" : "support"}` : null,
          logged ? `${logged} ${logged > 1 ? "jeux finis" : "jeu fini"}` : null,
          listed ? `${listed} ${listed > 1 ? "listes" : "liste"}` : null,
          completed.size ? `${completed.size} ${completed.size > 1 ? "jeux complétés" : "jeu complété"}` : null,
        ].filter(Boolean);
        if (!parts.length) {
          loadCovers(collectionRef.current.map(picOf)); // réimporter relance au moins les jaquettes ratées
          return offerUndo(null, files.length > 1 ? "Rien de nouveau dans ces fichiers" : "Rien de nouveau dans ce fichier");
        }
        offerUndo(() => {
          writeAll({ licences: current, collection: beforeCollection, journal: beforeJournal, lists: beforeLists });
          if (tinted) saveSupports(beforeSupports);
        }, `Importé : ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}` : parts[0]}${bad ? ` (${bad} ${bad > 1 ? "fichiers illisibles" : "fichier illisible"})` : ""}`);
    }
  }

  // --- Barre « Annuler » (comme Gmail) ---
  function offerUndo(restore, label) {
    clearTimeout(undoTimer.current);
    setUndo({ key: uid(), restore, label });
    undoTimer.current = setTimeout(() => setUndo(null), 4500);
  }

  // Une nouvelle version est prête : le message reste jusqu'à ce qu'on relance
  useEffect(() => {
    const ready = (e) => {
      clearTimeout(undoTimer.current);
      setUndo({ key: uid(), restore: e.detail, label: "Nouvelle version prête", action: "Relancer" });
    };
    window.addEventListener("rota-update", ready);
    return () => window.removeEventListener("rota-update", ready);
  }, []);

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
      setTrophy({ key: uid(), title: "Platine", name: a.name, sub: "Licence terminée à 100 %", platinum: true });
      setCelebrateId(fid);
      setTimeout(() => setCelebrateId((cur) => (cur === fid ? null : cur)), 900);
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
    const games = owned.map((g) => withStatus({ id: uid(), name: g.name, category: "jeux", link: null, platform: null }, links.statuses.get(g.id) || "todo"));
    const f = { id: uid(), name, games, color: color || undefined };
    persist([...franchisesRef.current, f]);
    settleAll(owned.map((g) => g.id));
    openLicence(f.id);
  }

  function openRename(f) {
    setEditName(f.name);
    setEditColor(f.color || licColor(f, T).key);
    setSheet({ type: "rename", fid: f.id });
  }

  function openEditGame(fid, g) {
    const f = franchisesRef.current.find((x) => x.id === fid);
    if (!f) return;
    setSheet({ type: "editGame", fid, gid: g.id, look: searchName(f, g), game: { name: g.name, status: g.status || "todo", platform: g.platform || "", own: g.own || "auto", note: g.note || "", link: g.link || "", cover: licenceCover(f, g), pic: licencePic(f, g), category: normalizeCategory(g.category) } });
  }
  // Fermer une fenêtre : une fiche garde ce qu'on y a changé, un ajout s'annule
  function closeSheets() {
    if (!collectionSheet && !journalSheet && !sheet) return; // déjà en train de se fermer
    if (leaveSheet.current) return leaveSheet.current();
    setCollectionSheet(null);
    setJournalSheet(null);
    setSheet(null);
  }
  useEffect(() => {
    if (!collectionSheet && !journalSheet && !sheet) beforeSheet.current = null;
  }, [collectionSheet, journalSheet, sheet]);
  // keep : l'app passe en arrière-plan, la fiche reste ouverte. « Annuler » revient avant tout ça
  function savedFrom(keep) {
    const before = beforeSheet.current || readAll();
    beforeSheet.current = keep ? before : null;
    return before;
  }
  function saveLicenceGame(next, keep) {
    const before = savedFrom(keep);
    const { fid, gid, look, game } = sheet;
    if (next.cover !== game.cover) {
      // Le jeu est dans Collection : on change la jaquette là-bas, tout le reste suit
      const twin = collectionRef.current.find((c) => (links.linked.get(c.id) || []).length === 1 && links.linked.get(c.id)[0].gid === gid);
      if (twin && !noCover(next.cover)) saveGame(twin.id, { name: twin.name, console: twin.console, cover: next.cover });
      else saveLicCovers({ [gid]: [look, next.cover || "none", 1] });
    }
    const change = { name: next.name, link: normalizeLink(next.link.trim()) || null, platform: next.platform.trim() || null, note: next.note.trim() || undefined, own: next.own === "auto" ? undefined : next.own };
    persist(franchisesRef.current.map((f) => (f.id !== fid ? f : { ...f, games: f.games.map((g) => (g.id === gid ? { ...g, ...change } : g)) })));
    const now = franchisesRef.current.flatMap((f) => f.games).find((g) => g.id === gid);
    if (now && (now.status || "todo") !== next.status) changeStatuses([[{ game: gid }, next.status]]);
    if (keep) return;
    offerUndo(backTo(before), `« ${next.name} » modifié`);
    setSheet(null);
  }
  function openAddGame(fid) {
    setSheet({ type: "addGame", fid });
  }

  function commitSheet() {
    if (!sheet) return;
    if (sheet.type === "addGame") {
      const added = (newGameInputs[sheet.fid] || "").trim();
      if (!added) return;
      addGame(sheet.fid);
      setSheet((x) => ({ ...x, added }));
      return;
    }
    const name = editName.trim();
    if (!name) {
      setSheet(null);
      return;
    }
    if (sheet.type === "new") {
      addFranchise(name, editColor, series ? series.games.filter((g) => !series.off.includes(g.id)) : []);
    } else if (sheet.type === "rename") {
      persist(franchisesRef.current.map((f) => (f.id === sheet.fid ? { ...f, name, color: editColor || f.color } : f)));
    }
    setSheet(null);
  }

  // L'image de ce qu'on va supprimer : le jeu, ou le premier jeu illustré de la licence
  function deletePic({ franchiseId, gameId }) {
    const f = franchises.find((x) => x.id === franchiseId);
    return f && f.games.filter((g) => !gameId || g.id === gameId).map((g) => licencePic(f, g)).find((c) => !noCover(c));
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
    const licence = franchisesRef.current.find((f) => f.id === fid);
    const copies = category === "jeux" && licence ? ownedCopies(indexCollection(collectionRef.current), licence.name, name).filter((c) => !links.linked.has(c.id)) : [];
    const w = readAll();
    const known =
      ["done", "playing", "paused", "dropped"].find((st) => copies.some((c) => links.statuses.get(c.id) === st)) ||
      (category === "jeux" && licence && statusOfName(w, mapOf(w), fullName(licence.name, name))) ||
      "todo";
    const game = withStatus({ id: newId, name, category, link: link || null, platform: platform || null }, known);
    persist(franchisesRef.current.map((f) => (f.id === fid ? { ...f, games: [...f.games, game] } : f)));
    setNewGameInputs((s) => ({ ...s, [fid]: "" }));
    setNewGameLink((s) => ({ ...s, [fid]: "" }));
    setNewGamePlatform((s) => ({ ...s, [fid]: "" }));
    setJustAddedGameId(newId);
    setTimeout(() => setJustAddedGameId((cur) => (cur === newId ? null : cur)), 400);
  }

  function cycleStatus(fid, gid) {
    const f = franchisesRef.current.find((x) => x.id === fid);
    const g = f && f.games.find((x) => x.id === gid);
    if (g && !changeStatuses([[{ game: gid }, nextOf(g.status || "todo")]]).full) buzz("light");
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
    const changes = [[{ game: current.id }, "done"]];
    if (followUp && !othersPlaying) changes.push([{ game: followUp.id }, "playing"]);
    const { before, full } = changeStatuses(changes);
    offerUndo(backTo(before), `« ${current.name} » terminé`);
    if (!full) buzz("light");
  }

  // --- Ordre : keys = les éléments visibles dans leur nouvel ordre, les autres gardent leur place ---
  const reorder = (list, keys) => {
    const byId = new Map(list.map((x) => [x.id, x]));
    let i = 0;
    return list.map((x) => (keys.includes(x.id) ? byId.get(keys[i++]) : x));
  };
  // Collection : déplacer un jeu garde l'ordre affiché et le fait devenir « Mon ordre »
  function sortCollection(sort) {
    setCollectionSort(sort);
    store.set("rota-collection-sort", sort);
  }
  function orderCollection(keys) {
    const before = collectionRef.current;
    const was = collectionSort;
    persistCollection(reorder(arrange(before, was, links.statuses), keys));
    sortCollection("manual");
    offerUndo(() => {
      persistCollection(before);
      sortCollection(was);
    }, "Ordre des jeux changé");
  }
  function orderLicences(keys) {
    const before = franchisesRef.current;
    persist(reorder(before, keys));
    offerUndo(() => persist(before), "Ordre des licences changé");
  }
  function orderGames(fid, catKey, keys) {
    const before = franchisesRef.current;
    persist(before.map((f) => (f.id !== fid ? f : { ...f, games: CATEGORIES.flatMap((c) => reorder(f.games.filter((g) => normalizeCategory(g.category) === c.key), c.key === catKey ? keys : [])) })));
    offerUndo(() => persist(before), "Ordre changé");
  }

  // --- Dé / navigation ---
  function openLicence(fid) {
    if (view === "home" && !selectedFid) homeScroll.current = window.scrollY;
    setNavDir("none");
    setSearchQuery("");
    setSelectedFid(fid);
  }
  function closeLicence() {
    setNavDir("back");
    setSelectedFid(null);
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

  // Lecture et visionnage ne se montrent que si une licence en contient
  const shownStats = catStats.some((c) => c.key !== "jeux" && c.total > 0) ? catStats.filter((c) => c.total > 0) : NONE;

  const { activeFranchises, searchedCount } = useMemo(() => {
    const q = dq.trim().toLowerCase();
    const searched = q ? franchises.filter((f) => f.name.toLowerCase().includes(q) || f.games.some((g) => g.name.toLowerCase().includes(q))) : franchises;
    const active = searched;
    const sorted =
      sortMode === "alpha"
        ? [...active].sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }))
        : sortMode === "completion"
        ? [...active].sort((a, b) => completionPct(b) - completionPct(a))
        : active;
    return { activeFranchises: sorted, searchedCount: searched.length };
  }, [franchises, dq, sortMode]);

  const links = useMemo(() => linkAll(franchises, collection, (g) => normalizeCategory(g.category) === "jeux"), [franchises, collection]);
  linksRef.current = links;
  useEffect(() => {
    if (!collectionLoaded || !franchises.length) return;
    const go = () => {
      loadCovers(franchisesRef.current.flatMap((f) => f.games.map((g) => licencePic(f, g))).filter(Boolean));
      findLicenceCovers();
    };
    const t = setTimeout(go, 400);
    window.addEventListener("online", go);
    return () => {
      clearTimeout(t);
      window.removeEventListener("online", go);
    };
  }, [franchises, collectionLoaded, links, licCovers]);
  const missing = useMemo(
    () =>
      collection.length
        ? franchises
            .map((f) => ({ f, games: f.games.filter((g) => g.status !== "done" && g.status !== "dropped" && links.games.get(g.id)?.state === "missing") }))
            .filter((x) => x.games.length)
        : [],
    [franchises, collection, links]
  );
  const missingCount = missing.reduce((n, x) => n + x.games.length, 0);
  const statusCounts = useMemo(
    () => STATUSES.map((st) => [st, collection.filter((g) => links.statuses.get(g.id) === st).length]),
    [collection, links]
  );
  const collectionGroups = useMemo(() => {
    // Avec un avancement choisi, chaque console compte ce qu'elle afficherait
    const counts = (g) => !collectionStatus || links.statuses.get(g.id) === collectionStatus;
    const m = new Map();
    collection.forEach((g) => m.set(consoleGroup(g.console), (m.get(consoleGroup(g.console)) || 0) + (counts(g) ? 1 : 0)));
    const buy = collection.filter((g) => g.want && counts(g)).length;
    return (collection.length ? menuFamilies(m, consoleGroup) : []).concat(collection.some((g) => g.want) ? [[BUY, buy]] : []);
  }, [collection, supports, links, collectionStatus]);
  // Une catégorie assemblée ou séparée change de nom : le filtre ouvert la suit
  useEffect(() => {
    const there = (x) => collectionGroups.some(([n]) => n === x);
    if (collectionFilter.every(there)) return;
    const moved = collectionFilter.map((x) => (x === BUY || there(x) ? x : consoleGroup(x.split("/")[0])));
    setCollectionFilter(moved.filter(there).reduce((list, x) => (list.includes(x) ? list : flipIn(list, x)), []));
  }, [collectionGroups, collectionFilter]);
  const unsorted = useMemo(() => collection.filter((g) => choicesFor(g.console)), [collection, supports]);
  // Les jeux en cours, une seule fois chacun, qu'ils soient dans la collection ou seulement dans une licence
  const inJournal = view === "journal";
  const itemMap = useMemo(() => (inJournal ? mapOf({ licences: franchises, collection, lists, journal }, links.linked) : null), [inJournal, franchises, collection, lists, journal, links]);
  // Une seule fois, à la première ouverture de cette version : ce qui n'était pas d'accord le devient
  useEffect(() => {
    if (!loaded || !collectionLoaded) return;
    (async () => {
      if ((await store.get("rota-linked")) === "1") return;
      store.set("rota-linked", "1");
      const before = readAll();
      const fixed = settleAll();
      if (fixed) offerUndo(backTo(before), fixed > 1 ? `${fixed} jeux remis d'accord partout` : "1 jeu remis d'accord partout");
    })();
  }, [loaded, collectionLoaded]);
  const nowPlaying = useMemo(() => {
    const linked = new Set([...links.linked.values()].flat().map((x) => x.gid));
    const loose = franchises.flatMap((f) => f.games.filter((g) => g.status === "playing" && normalizeCategory(g.category) === "jeux" && !linked.has(g.id)).map((g) => ({ name: searchName(f, g), cover: licencePic(f, g) })));
    const all = [...collection.filter((g) => links.statuses.get(g.id) === "playing"), ...loose];
    const seen = new Set();
    return all.filter((g) => !seen.has(keyOf(g.name)) && seen.add(keyOf(g.name)));
  }, [collection, franchises, links]);
  const nowCover = useMemo(() => {
    const shown = nowPlaying.filter((g) => !noCover(g.cover));
    return (shown.find((g) => nowName && keyOf(g.name) === keyOf(nowName)) || shown[0] || {}).cover;
  }, [nowPlaying, nowName]);
  // Un jeu de plus alors qu'il y en a déjà trois en cours
  useEffect(() => {
    const was = started.current;
    started.current = null;
    if (!was || !tooMany || nowPlaying.length < 4) return;
    offerUndo(backTo(was), `Ça fait ${nowPlaying.length} jeux en cours`);
  }, [nowPlaying]);
  const consoleNames = useMemo(() => [...new Set([...supports.map((x) => x.name), ...collection.map((g) => g.console)])].filter(Boolean), [supports, collection]);
  const familyOf = (f) => ({ id: f.id, name: f.name, done: f.games.filter((g) => g.status === "done").length, total: f.games.length, games: flatten(f.games).map((g) => ({ id: g.id, name: g.name, status: g.status || "todo", cover: licencePic(f, g) })) });
  const licenceOf = (id) => {
    const own = (links.linked.get(id) || [])[0];
    const f = own && franchises.find((x) => x.games.some((g) => g.id === own.gid));
    return f ? familyOf(f) : null;
  };
  const [heroId, setHeroId] = useState(null);
  const adding = !!sheet && sheet.type === "new";
  const suggestions = useMemo(() => (adding ? suggestSeries(collection, franchises) : NONE), [adding, collection, franchises]);

  const playingItems = useMemo(() => {
    const out = [];
    for (const f of franchises) {
      for (const g of flatten(f.games)) {
        if (g.status === "playing") out.push({ f, g, follow: followUpOf(f.games, g.id) });
      }
    }
    return out;
  }, [franchises]);

  // --- Actions stables passées aux cartes ---
  const actRef = useRef(null);
  actRef.current = {
    menuGame,
    menuFranchise,
    open: openLicence,
    openAdd: openAddGame,
    orderGames,
    cycle: cycleStatus,
    advance: advanceFranchise,
    editGame: openEditGame,
  };
  const editCollectionItem = useMemo(() => (g) => setCollectionSheet({ ...g, key: g.id }), []);
  const act = useMemo(() => new Proxy({}, { get: (_, k) => (...a) => actRef.current[k](...a) }), []);

  // Tout ce qu'une licence affiche, en valeurs simples : une carte ne se redessine que si elle change
  const shelfChoice = (
    <>
      <FieldLabel T={T} style={{ margin: "18px 0 8px" }}>Étagère</FieldLabel>
      <Choices
        T={T}
        cols={4}
        label="Étagère"
        value={shelfStyle}
        onPick={(k) => {
          setShelfStyle(k);
          store.set("rota-shelf", k);
        }}
        options={SHELF_LOOKS}
      />
    </>
  );
  const coversKeyOf = (f) => JSON.stringify(f.games.map((g) => [g.id, licencePic(f, g)]).filter((x) => x[1]));
  const cardProps = (f) => ({ f, coversKey: coversKeyOf(f), T, query: dq, celebrate: celebrateId === f.id, act });
  const page = (selectedFid && !dq.trim() && franchises.find((f) => f.id === selectedFid)) || null;
  const pageOwn = page && collection.length ? JSON.stringify(page.games.filter((g) => links.games.has(g.id)).map((g) => [g.id, ownLabel(links.games.get(g.id))])) : "";
  const pageDone = page ? page.games.filter((g) => g.status === "done").length : 0;

  const sheetFranchise = sheet ? franchises.find((f) => f.id === sheet.fid) : null;
  // Le jeu à montrer en grand : un jeu en cours, sinon un en pause, sinon un à commencer
  const inLicence = (f, g, extra) => ({ id: g.id, name: g.name, cover: licencePic(f, g), licence: f.name, games: f.games, done: f.games.filter((x) => x.status === "done").length, total: f.games.length, onLicence: () => openLicence(f.id), onOpen: () => openEditGame(f.id, g), ...extra });
  const startCta = (st, go) => ({ label: { playing: "Terminé", paused: "Reprendre" }[st] || "Commencer", Icon: st === "playing" ? Check : Play, go });
  function heroList() {
    if (!nowBack || searchQuery.trim() && view === "home") return NONE;
    if (view === "home" && page) {
      const flat = flatten(page.games);
      if (!flat.length) return NONE;
      const now = nextStep(page.games);
      const follow = now && followUpOf(page.games, now.id);
      const gaveUp = flat.filter((g) => g.status === "dropped").length;
      const link = now && links.games.get(now.id); // rien pour un livre ou un film
      const missing = !!link && ownLabel(link) === "missing";
      if (!now) return [inLicence(page, flat[flat.length - 1], { name: page.name, licence: null, onLicence: undefined, onOpen: undefined, kicker: gaveUp ? `${gaveUp > 1 ? `${gaveUp} abandonnés` : "1 abandonné"}, plus rien à faire ici` : "Platine · Licence terminée à 100 %" })];
      const kicker = [{ playing: "En cours", paused: "En pause" }[now.status] || (flat.some((g) => g.status === "done") ? "À suivre" : "Pour commencer"), missing && "À acheter", follow ? `Ensuite : ${follow.name}` : "Le dernier de la licence"].filter(Boolean).join(" · ");
      return [inLicence(page, now, { licence: null, onLicence: undefined, kicker, cta: startCta(now.status, () => (now.status === "playing" ? advanceFranchise(page.id, now.id) : cycleStatus(page.id, now.id))) })];
    }
    if (view === "home") {
      if (playingItems.length) return playingItems.map(({ f, g, follow }) => inLicence(f, g, { kicker: follow ? `En cours · Ensuite : ${follow.name}` : "En cours · Le dernier de la licence", cta: startCta("playing", () => advanceFranchise(f.id, g.id)) }));
      const next = franchises.map((f) => ({ f, g: nextStep(f.games) })).filter((x) => x.g);
      next.sort((a, b) => (b.g.status === "paused") - (a.g.status === "paused"));
      return next.slice(0, 8).map(({ f, g }) => inLicence(f, g, { kicker: g.status === "paused" ? "En pause" : "À suivre", cta: startCta(g.status, () => cycleStatus(f.id, g.id)) }));
    }
    if (view === "journal") return journalHeroes();
    if (view !== "collection" || byStatus || collectionStatus || collectionFilter.length || collectionFormat || collectionQuery.trim() || collectionLayout === "list") return NONE;
    const statusOf = (g) => links.statuses.get(g.id) || "todo";
    const having = (st) => collection.filter((g) => !noCover(g.cover) && statusOf(g) === st && (st === "playing" || !notOwned(g)));
    let kept = [...having("playing"), ...having("paused")].slice(0, 14);
    if (!kept.length) {
      // Rien de commencé : quelques idées, différentes chaque jour
      const list = having("todo");
      const day = Math.floor(Date.now() / 86400000);
      kept = [...new Set(Array.from({ length: Math.min(7, list.length) }, (_, i) => list[(day * 7 + i * 13) % list.length]))];
    }
    return kept.map((g) => {
      const own = (links.linked.get(g.id) || [])[0];
      const f = own && franchises.find((x) => x.games.some((y) => y.id === own.gid));
      const st = statusOf(g);
      const to = st === "playing" ? "done" : "playing";
      return {
        id: g.id,
        name: g.name,
        cover: picOf(g),
        kicker: [{ playing: "En cours", paused: "En pause", todo: "Et si tu commençais…" }[st], g.console].filter(Boolean).join(" · "),
        ...(f ? { licence: f.name, games: f.games, done: f.games.filter((x) => x.status === "done").length, total: f.games.length, onLicence: () => (openTab("home"), setSelectedFid(f.id)) } : null),
        cta: startCta(st, () => changeOwned(g, to, to === "done" ? `« ${g.name} » terminé` : `« ${g.name} » est en cours`)),
        onOpen: () => editCollectionItem(g),
      };
    });
  }
  // Journal : les derniers jeux finis de la page. Dans une liste, ceux qu'il reste à faire
  function journalHeroes() {
    if (journalQuery.trim() || (journalLayout || collectionLayout) === "list") return NONE;
    const start = (x, st, kicker, extra) => {
      const to = st === "playing" ? "done" : "playing";
      const go = () => {
        const { before } = changeStatuses([[{ name: x.name, console: x.console }, to]]);
        offerUndo(backTo(before), to === "done" ? `« ${x.name} » terminé` : `« ${x.name} » est en cours`);
      };
      return { id: `j:${x.id}`, name: x.name, cover: x.cover, kicker: [kicker, x.console].filter(Boolean).join(" · "), cta: startCta(st, go), ...extra };
    };
    const shownAs = (x) => ({ ...journalItem(x), from: x });
    const pictured = (x) => !noCover(x.cover);
    if (openedList) {
      const items = openedList.items.map((x) => ({ id: x.id, status: statusOfItem(x) }));
      const st = new Map(items.map((x) => [x.id, x.status]));
      const left = openedList.items.filter((x) => st.get(x.id) !== "done" && st.get(x.id) !== "dropped");
      left.sort((a, b) => (st.get(b.id) === "playing") - (st.get(a.id) === "playing"));
      const about = { licence: openedList.name, games: items, done: items.filter((x) => x.status === "done").length, total: items.length };
      return left.slice(0, 20).map(shownAs).filter(pictured).slice(0, 14).map((x) => start(x, st.get(x.id), { playing: "En cours", paused: "En pause" }[st.get(x.id)] || "Dans ta liste", { ...about, onOpen: () => editJournal(x.from, openedList.id) }));
    }
    const now = new Date().getFullYear();
    const year = typeof journalPick === "number" ? journalPick : now;
    const finished = journal.filter((x) => yearOf(x) === year);
    if (finished.length) return finished.reverse().slice(0, 20).map(shownAs).filter(pictured).slice(0, 14).map((x) => ({ id: `j:${x.id}`, name: x.name, cover: x.cover, kicker: [monthOf(x) ? `Fini le ${monthOf(x)}` : `Fini en ${year}`, x.console].filter(Boolean).join(" · "), onOpen: () => editJournal(x.from) }));
    // Rien encore cette année : les jeux en cours, pour finir le premier
    if (year !== now) return NONE;
    return collection
      .filter((g) => !noCover(g.cover) && links.statuses.get(g.id) === "playing")
      .slice(0, 14)
      .map((g) => start({ ...g, cover: picOf(g) }, "playing", `Le premier de ${year} ?`, { onOpen: () => editCollectionItem(g) }));
  }
  const heroItems = heroList();
  // Les grandes images de la page se préparent pendant qu'on regarde la première
  const heroCovers = heroItems.slice(0, 8).map((x) => x.cover).join("\n");
  useEffect(() => {
    if (!heroCovers) return;
    const t = setTimeout(() => loadArtLater(heroCovers.split("\n")), 1500);
    return () => clearTimeout(t);
  }, [heroCovers]);
  const chooseHero = (id) => {
    buzz("light");
    setHeroId(id);
  };
  const heroShown = heroItems.find((x) => x.id === heroId) || heroItems.find((x) => nowName && view !== "journal" && keyOf(x.name) === keyOf(nowName)) || heroItems[0] || null;
  // Sans jeu en grand, une page garde l'ambiance d'un jeu : le dernier fini dans le Journal, celui en cours ailleurs
  const lastDone = view === "journal" && journal.length ? journal[journal.length - 1] : null;
  const ambience = view === "settings" || page ? null : lastDone ? journalItem(lastDone).cover || nowCover : nowCover;
  const newName = sheet && sheet.type === "addGame" ? newGameInputs[sheet.fid] || "" : "";
  const newCat = (sheet && newGameCategory[sheet.fid]) || "jeux";

  // Barre latérale du Mac : le jeu auquel tu joues en ce moment
  const playingNow = desktop ? collection.filter((g) => links.statuses.get(g.id) === "playing") : NONE;
  const playingGame = playingNow.find((g) => nowName && keyOf(g.name) === keyOf(nowName)) || playingNow[0];
  const playingCard = playingGame ? { name: playingGame.name, cover: picOf(playingGame), go: () => editCollectionItem(playingGame) } : null;

  const aboutRow = (
    <SettingRow
      T={T}
      icon={<Info size={20} />}
      title="Rota"
      sub={`Version 5.9 · ${syncToken ? "données synchronisées par ton compte GitHub" : "tes données restent sur cet appareil"}`}
    />
  );

  const platformsRow = (
    <SettingRow
      T={T}
      icon={<Gamepad2 size={20} />}
      title="Supports et couleurs"
      sub={`${supports.length} ${supports.length > 1 ? "supports" : "support"} · couleurs, ordre et catégories`}
      right={
        <span style={{ color: T.onSurfaceVariant, display: "flex", marginRight: -6 }}>
          <ChevronRight size={20} />
        </span>
      }
      onClick={() => setShowSupports(true)}
    />
  );

  return (
    <Desktop.Provider value={desktop}>
    <Rail.Provider value={desktop && rail}>
    <div ref={pageRef} className={`rota-root min-h-screen ${desktop ? "desk" : "w-full"}`} style={{ position: "relative", isolation: "isolate", background: T.surface, color: T.onSurface, fontFamily: FONT, overflowX: desktop ? undefined : "hidden", boxSizing: "border-box", paddingLeft: desktop ? sideW : 0, transition: desktop && !tiles ? `padding-left ${FOLD_MS}ms ${EASE}` : undefined }}>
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
        .side-item:hover:not([aria-current]):not([aria-pressed=true]) { background: rgba(255,255,255,0.09) !important; }
        .desk.rota-root { overflow-x: clip; }
        .desk.rota-root.flipping { overflow-x: visible; }
        html.flipping-page { overflow-x: hidden; }
        .titlebar { -webkit-app-region: drag; app-region: drag; }
        .titlebar button, .titlebar input { -webkit-app-region: no-drag; app-region: no-drag; }
        .on-hover { opacity: 0; transition: opacity 120ms ease; }
        .row-main:hover .on-hover, .row-main:focus-within .on-hover { opacity: 1; }
        .desk .tile:hover .cover { transform: scale(1.035); box-shadow: 0 0 0 2.5px #fff, 0 16px 36px rgba(0,0,0,0.6); }
        .cover::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.28) 50%, transparent 62%); transform: translateX(-120%); }
        .desk .tile:hover .cover::after { transform: translateX(120%); transition: transform 450ms ease; }
        .done-check:active > span { transform: scale(0.82); }
        .desk .done-check:hover > span { box-shadow: 0 0 0 2px var(--next) !important; }
        ${desktop ? "html { color-scheme: dark; }" : ""}
        .desk button, .desk [role="button"], .desk .row-main { cursor: default !important; }
        .desk .press:active, .desk .morph:active { transform: none; }
        .desk .m3-btn:active::after { opacity: 0.14; }
        .desk .setting-icon svg { width: 18px; height: 18px; }
        .desk .field:focus-within, .desk textarea:focus { box-shadow: 0 0 0 3px ${glass(T.primary, 0.45)}; }
        .name-field:focus { background: rgba(0,0,0,0.35) !important; box-shadow: 0 0 0 2px ${glass(T.primary, 0.7)}; }
        .desk .name-field:hover { background: rgba(255,255,255,0.1); }
        .desk ::selection { background: ${T.primaryContainer}; }
        .menu-item:hover, .menu-item:focus-visible { background: var(--menu-bg); color: var(--menu-fg) !important; outline: none !important; }
        body.dragging, body.dragging * { cursor: grabbing !important; }
        .desk button:focus-visible, .desk [role="button"]:focus-visible { outline: 2px solid ${T.primary}; outline-offset: 2px; }
        .morph { transition: border-radius 220ms ${SPRING}, background-color 200ms ease, color 200ms ease, transform 220ms ${SPRING}; }
        .morph:active { transform: scale(0.97); }
        .spine-box { transition: transform 220ms ${EASE}, background-color 200ms ease; }
        .desk .spine-box:hover { transform: translateY(-10px); }
        .veil { position: absolute; inset: 0; background: #17171A; opacity: 0; pointer-events: none; transition: opacity 200ms ${EASE}; }
        .veil-on { opacity: 0.64; }
        .done-name { opacity: 0.6; transition: opacity 200ms ${EASE}; }
        [data-bright] .veil-on { opacity: 0; }
        [data-bright] .done-name { opacity: 1; }
        .done-check { transition: opacity 160ms ease, visibility 0s; }
        .desk .tile .done-check[data-todo] { opacity: 0; }
        .desk .tile:hover .done-check[data-todo], .desk .done-check[data-todo]:focus-visible { opacity: 1; }
        [data-observe] .done-check { opacity: 0; visibility: hidden; transition: opacity 160ms ease, visibility 0s 160ms; }
        .lic-shelf { transition: transform 160ms ${EASE}; }
        .desk .lic:hover .lic-shelf { transform: translateY(-3px); }
        .lic:active .lic-shelf { transform: scale(0.985); }
        .tile .cover { transition: transform 200ms ${SPRING}, box-shadow 160ms ease; }
        .tile:active .cover { transform: scale(0.95); }
        @keyframes fabIn { from { opacity: 0; transform: scale(0.4) rotate(-45deg); } to { opacity: 1; transform: none; } }
        .sync-spin { animation: syncSpin 900ms linear infinite; }
        @keyframes syncSpin { to { transform: rotate(360deg); } }
        .burst { animation: burst 620ms ${EASE} forwards; opacity: 0; }
        @keyframes burst { 0% { opacity: 1; transform: translate(0,0) scale(0.4); } 70% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(1); } }
        @keyframes snackIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes pickIn { from { opacity: 0; transform: ${desktop ? "translateX(18px)" : "translateX(48px) rotate(5deg) scale(0.9)"}; } to { opacity: 1; transform: none; } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.88); } to { opacity: 1; transform: scale(1); } }
        @keyframes itemIn { from { opacity: 0; transform: translateY(-6px) scale(0.98); } to { opacity: 1; transform: none; } }
        @keyframes viewIn { from { opacity: 0; transform: translate3d(32px,0,0); } to { opacity: 1; transform: none; } }
        @keyframes viewBack { from { opacity: 0; transform: translate3d(-32px,0,0); } to { opacity: 1; transform: none; } }
        @keyframes artDrift { from { transform: scale(1.005); } to { transform: scale(1.075) translate3d(-0.8%, -0.7%, 0); } }
        @keyframes artAway { to { transform: translate3d(0, 90px, 0); opacity: 0.12; } }
        .art-drift { animation: artDrift 14s ease-out both; }
        @supports (animation-timeline: scroll()) { .art-away { animation: artAway linear both; animation-timeline: scroll(root); animation-range: 0 620px; } }
        @keyframes textIn { from { opacity: 0; transform: translate3d(-18px, 0, 0); } to { opacity: 1; transform: none; } }
        .pick { transition: width 220ms ${SPRING}, box-shadow 200ms ease, opacity 200ms ease; }
        .desk .pick:hover { opacity: 1 !important; }
        @keyframes trophyIn { 0% { opacity: 0; transform: translate(-50%, -130%) scale(0.86); } 12% { opacity: 1; transform: translate(-50%, 8px) scale(1.02); } 17%, 88% { opacity: 1; transform: translate(-50%, 0) scale(1); } 100% { opacity: 0; transform: translate(-50%, -110%) scale(0.94); } }
        @keyframes trophyShine { 0%, 22% { transform: translateX(-130%) skewX(-20deg); } 46%, 100% { transform: translateX(230%) skewX(-20deg); } }
        @keyframes homeIn { from { opacity: 0; } to { opacity: 1; } }
        .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        @media (prefers-reduced-motion: reduce) { .rota-root *, .rota-root *::after { animation-duration: 1ms !important; transition-duration: 1ms !important; } }
      `}</style>

      {heroShown && <HeroArt cover={heroShown.cover} T={T} />}
      {!heroShown && nowBack && ambience && <HeroArt cover={ambience} T={T} quiet />}
      {trophy && <TrophyToast key={trophy.key} {...trophy} onDone={() => setTrophy(null)} />}
      {fly && (
        <FinishFly
          key={fly.key}
          {...fly}
          onDone={(landed) => {
            setFly(null);
            if (landed) buzz("light");
          }}
        />
      )}
      {view === "collection" ? (
        <div key="collection" style={{ animation: "homeIn 140ms ease" }}>
          <ShelfLook.Provider value={shelfStyle}>
          <CollectionView
            hero={heroShown}
            heroOthers={heroItems}
            onHero={chooseHero}
            all={byStatus}
            onAll={byStatus && !collectionStatus ? leaveStatuses : openStatuses}
            onOpenStatus={openStatus}
            onOrder={orderConsoles}
            observe={observing}
            onObserve={() => {
              buzz("light");
              toggleSetting("rota-observe", !observing, setObserving);
            }}
            sort={collectionSort}
            format={collectionFormat}
            setFormat={setCollectionFormat}
            onFilters={() => setShowFilters(true)}
            onOrderGames={orderCollection}
            startY={scrollPos.current.collection}
            unsorted={(collectionFilter.length ? collectionFilter.some(choicesFor) : !collectionStatus && !byStatus && !sortSnooze) ? unsorted : NONE}
            onSort={() => setShowSort(true)}
            onSortLater={sortSnooze ? undefined : sortLater}
            items={collection}
            loaded={collectionLoaded}
            T={T}
            scrolled={scrolled}
            query={collectionQuery}
            setQuery={setCollectionQuery}
            filter={collectionFilter}
            setFilter={(v) => {
              setCollectionFilter(v);
              toTop();
            }}
            status={collectionStatus}
            setStatus={filterStatus}
            onPick={openPicker}
            onEdit={editCollectionItem}
            onImport={() => fileInputRef.current && fileInputRef.current.click()}
            onSettings={openSettings}
            layout={collectionLayout}
            statuses={links.statuses}
            onAdd={openAddSheet}
            onMenu={openTileMenu}
            onToggleDone={toggleDone}
            onLayout={(id) => {
              setCollectionLayout(id);
              store.set("rota-collection-grid", LAYOUTS.find(([x]) => x === id)[2]);
            }}
          />
          </ShelfLook.Provider>
        </div>
      ) : view === "journal" ? (
        <div key="journal" style={{ animation: "homeIn 140ms ease" }}>
          <ShelfLook.Provider value={shelfStyle}>
          <JournalView
            hero={heroShown}
            heroOthers={heroItems}
            onHero={chooseHero}
            selected={journalSel}
            setSelected={(ids) => {
              buzz("light");
              setJournalSel(ids);
            }}
            onRemoveMany={removeMany}
            left={desktop ? sideW : 0}
            onWall={(year, items) => setWall({ year, items })}
            startY={scrollPos.current.journal}
            entries={journal}
            lists={lists}
            statusOf={statusOfItem}
            itemOf={journalItem}
            stamp={itemMap}
            look={{
              layout: journalLayout || collectionLayout,
              setLayout: (id) => {
                setJournalLayout(id);
                store.set("rota-journal-layout", id);
              },
              sort: journalSort,
              filter: journalFilter,
              setFilter: (v) => {
                setJournalFilter(v);
                toTop();
              },
              format: journalFormat,
              setFormat: setJournalFormat,
              status: journalStatus,
              setStatus: setJournalStatus,
              onFilters: (list) => setJournalFilters(list ? "list" : "year"),
              clear: clearJournal,
            }}
            loaded={collectionLoaded}
            T={T}
            scrolled={scrolled}
            query={journalQuery}
            setQuery={setJournalQuery}
            pick={journalPick}
            setPick={(v) => {
              setJournalPick(v);
              clearJournal();
              window.scrollTo(0, 0);
            }}
            onEdit={editJournal}
            onMenu={(e, x, list) =>
              desktop &&
              openMenu(e, [
                { label: "Modifier…", go: () => editJournal(x, list) },
                { label: "Copier le nom", go: () => navigator.clipboard && navigator.clipboard.writeText(x.name).catch(() => {}) },
                { label: "Sélectionner", go: () => setJournalSel([x.id]) },
                "-",
                { label: list ? "Retirer de la liste" : "Retirer du journal", danger: true, go: () => deleteFromJournal({ ...x, list }) },
              ])
            }
            onListMenu={(e, id) =>
              desktop &&
              lists.some((l) => l.id === id) &&
              openMenu(e, [
                { label: "Renommer…", go: () => setListSheet(lists.find((l) => l.id === id)) },
                "-",
                { label: "Supprimer la liste", danger: true, go: () => deleteList(id) },
              ])
            }
            onToggle={toggleListItem}
            onOrder={orderListItems}
            onOrderYear={orderYear}
            oldest={journalOldest}
            onOrderLists={orderLists}
            onNewList={() => setListSheet({ name: "" })}
            onEditList={setListSheet}
            onAdd={openAddJournal}
            onSettings={openSettings}
          />
          </ShelfLook.Provider>
        </div>
      ) : view === "home" ? (
        <div key={page ? page.id : "home"} style={{ animation: desktop ? "homeIn 140ms ease" : page ? `viewIn 200ms ${EASE}` : navDir === "back" ? `viewBack 200ms ${EASE}` : "homeIn 140ms ease" }}>
          <ScreenHeader
            T={T}
            onBack={page ? closeLicence : undefined}
            title={page ? page.name : "Progression"}
            sub={page ? [!desktop && page.games.length && `${pageDone} sur ${page.games.length} terminés`].filter(Boolean).join(" · ") || null : stats.totalGames ? `${stats.totalDone} sur ${stats.totalGames} terminés · ${stats.pct} %` : null}
            scrolled={scrolled}
            query={searchQuery}
            setQuery={setSearchQuery}
            placeholder="Rechercher"
            searchLabel="Rechercher une licence"
            wide
            hero={heroShown && !desktop && !page ? <HeroText x={heroShown} others={heroItems} onChoose={chooseHero} T={T} /> : null}
            onAdd={page ? () => openAddGame(page.id) : openNewFranchise}
            addLabel={page ? "Ajouter un jeu" : "Nouvelle licence"}
            actions={
              page ? (
                <>
                  <IconBtn onClick={() => openRename(page)} label="Modifier la licence" T={T}>
                    <Pencil size={desktop ? 20 : 22} />
                  </IconBtn>
                </>
              ) : (
              <>
                <IconBtn onClick={() => setShowOptions(true)} label="Trier et filtrer" T={T}>
                  <SlidersHorizontal size={24} color={sortMode !== "manual" || hideCompleted || compact ? T.primary : undefined} />
                </IconBtn>
                {!desktop && (
                  <IconBtn onClick={openSettings} label="Paramètres" T={T}>
                    <Settings size={24} />
                  </IconBtn>
                )}
              </>
              )
            }
          />

          <main
            className={desktop ? "w-full" : "mx-auto w-full max-w-5xl px-4"}
            style={desktop ? { boxSizing: "border-box", padding: "8px 24px 40px" } : { paddingBottom: `calc(${NAV_H + 48}px + env(safe-area-inset-bottom))` }}
          >
            {page && (
              <LicencePage
                f={page}
                hero={heroShown}
                coversKey={coversKeyOf(page)}
                ownKey={pageOwn}
                T={T}
                query=""
                compact={compact}
                hideCompleted={hideCompleted}
                celebrate={celebrateId === page.id}
                justAddedGameId={justAddedGameId}
                act={act}
              />
            )}
            {!page && (
            <>
            {loaded && backupReminder && !syncToken && (franchises.length > 0 || collection.length > 0) && (!lastBackup || daysSince(lastBackup) >= 30) && Date.now() > backupSnooze && (
              <div className="flex items-center gap-3 mt-1" style={{ marginBottom: desktop ? 14 : 0, borderRadius: desktop ? SHAPE.macCard : SHAPE.card, background: T.surfaceContainer, padding: desktop ? "6px 6px 6px 14px" : "10px 6px 10px 18px" }}>
                <AlertCircle size={20} color={T.primary} className="shrink-0" />
                <div className="flex flex-col flex-1 min-w-0">
                  <span style={{ fontSize: desktop ? 13 : 14, fontWeight: 600 }}>Pense à sauvegarder</span>
                  <span style={{ fontSize: 12, color: T.onSurfaceVariant }}>
                    {lastBackup ? `Dernière sauvegarde ${sinceLabel(lastBackup)}` : "Aucune sauvegarde pour l'instant"}
                  </span>
                </div>
                <button onClick={handleExport} className="m3-btn shrink-0 px-3" style={{ ...BUTTON(desktop), color: T.primary }}>
                  Sauvegarder
                </button>
                <button onClick={snoozeBackup} aria-label="Plus tard" title={desktop ? "Plus tard" : undefined} className="m3-btn shrink-0 flex items-center justify-center" style={{ ...ICON_BUTTON(desktop), color: T.onSurfaceVariant }}>
                  <X size={18} />
                </button>
              </div>
            )}

            {heroShown && desktop && <HeroText x={heroShown} others={heroItems} onChoose={chooseHero} T={T} />}

            {!desktop && missingCount > 0 && !dq.trim() && (
              <button onClick={() => setShowMissing(true)} className="m3-btn w-full flex items-center text-left" style={{ marginTop: 12, height: 52, gap: 12, padding: "0 12px 0 18px", borderRadius: 26, background: T.surfaceContainer, color: T.onSurface, fontSize: 15 }}>
                <ShoppingBag size={20} color={BUY_BG} className="shrink-0" />
                <span className="flex-1 truncate">Il me manque {missingCount} {missingCount > 1 ? "jeux" : "jeu"}</span>
                <ChevronRight size={22} color={T.onSurfaceVariant} />
              </button>
            )}

            {loaded && franchises.length === 0 && (
              <div className="flex flex-col items-center text-center gap-3 px-6" style={{ paddingTop: 72 }}>
                <img src={LOGO_DATA_URI} alt="" width={64} height={64} draggable={false} style={{ borderRadius: 18, opacity: 0.9 }} />
                <span style={{ fontSize: 18, fontWeight: 600 }}>Aucune licence pour l'instant</span>
                <span style={{ fontSize: 14, color: T.onSurfaceVariant, lineHeight: "20px" }}>{desktop ? `Clique sur « Nouvelle licence », ou appuie sur ${CMD}N.` : "Appuie sur + pour créer ta première licence."}</span>
              </div>
            )}
            {loaded && franchises.length > 0 && searchedCount === 0 && (
              <p className="text-center" style={{ fontSize: 14, color: T.onSurfaceVariant, padding: "40px 16px" }}>
                Aucune licence ne correspond à « {searchQuery} ». {desktop ? `${CMD}N pour la créer.` : "Appuie sur + pour la créer."}
              </p>
            )}

            {activeFranchises.length > 0 && (
              <div style={{ marginTop: desktop ? 20 : 18, marginBottom: 8 }}>
                <RowHead T={T} label="Tes licences" count={activeFranchises.length} />
              </div>
            )}

            <ShelfLook.Provider value={shelfStyle}>
              <LicenceGrid list={activeFranchises} cardProps={cardProps} movable={sortMode === "manual" && !dq.trim()} onOrder={orderLicences} compact={compact} scope={`${sortMode} ${hideCompleted} ${dq}`} startY={homeScroll.current} />
            </ShelfLook.Provider>

            </>
            )}
          </main>
        </div>
      ) : (
        <div key="settings" style={{ animation: `viewIn 200ms ${EASE}` }}>
          {desktop ? (
            <ScreenHeader
              T={T}
              title="Paramètres"
              sub={syncToken ? "Synchronisé" : null}
              scrolled={scrolled}
              query={settingsQuery}
              setQuery={setSettingsQuery}
              placeholder="Rechercher un réglage"
              searchLabel="Rechercher un réglage"
              onAdd={handleExport}
              addLabel="Sauvegarder"
              addIcon={<Download size={18} />}
            />
          ) : (
            <>
          <header className="sticky top-0 z-30" style={{ ...frosted(T, scrolled), paddingTop: "env(safe-area-inset-top)" }}>
            <div className="mx-auto w-full max-w-md flex items-center gap-4 px-4" style={{ height: 72 }}>
              <button
                onClick={closeSettings}
                aria-label="Retour"
                className="m3-btn morph shrink-0 flex items-center justify-center"
                style={{ width: 48, height: 48, borderRadius: 24, background: T.surfaceContainerHigh, color: T.onSurface }}
              >
                <ArrowLeft size={24} />
              </button>
              <span style={{ fontSize: 20, fontWeight: 600, opacity: scrolled ? 1 : 0, transition: "opacity 200ms ease" }} aria-hidden="true">Paramètres</span>
            </div>
          </header>
          <h1 className="mx-auto w-full max-w-md" style={{ margin: "4px auto 20px", padding: "0 20px", fontSize: 32, lineHeight: "38px", fontWeight: 700, letterSpacing: "-0.6px" }}>Paramètres</h1>
            </>
          )}

          <main
            className={desktop ? "w-full grid items-start" : "mx-auto w-full max-w-md px-4"}
            style={desktop ? { boxSizing: "border-box", padding: "4px 24px 40px", gap: "0 24px", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))" } : { paddingBottom: "calc(40px + env(safe-area-inset-bottom))" }}
          >
            {/* Mac : une grille. Bandeau, puis deux cartes de trois lignes côte à côte, puis les cartes larges */}
            {/* Ta progression */}
            {desktop ? (
              !settingsQuery.trim() && (
                <div className="flex items-center min-w-0" style={{ gridColumn: "1 / -1", gap: 20, marginTop: 8, padding: "14px 20px", background: T.surfaceContainer, color: T.onSurface, borderRadius: SHAPE.macCard }}>
                  <img src={LOGO_DATA_URI} alt="" width={36} height={36} draggable={false} className="shrink-0" style={{ borderRadius: SHAPE.mac, display: "block" }} />
                  <div className="shrink-0 flex flex-col" style={{ width: 150 }}>
                    <span style={{ fontSize: 15, lineHeight: "20px", fontWeight: 650 }}>Ta progression</span>
                    <span className="truncate" style={{ fontSize: 12, lineHeight: "16px", opacity: 0.85 }}>{lastBackup ? `Sauvegardée ${sinceLabel(lastBackup)}` : "Jamais sauvegardée"}</span>
                  </div>
                  <div className="flex-1 min-w-0 grid" style={{ gridTemplateColumns: `repeat(${3 + shownStats.length}, minmax(max-content, 1fr))`, gap: 12 }}>
                    {[["Licences", franchises.length], ["Éléments", stats.totalGames], ["Terminés", `${stats.pct} %`], ...shownStats.map((c) => [c.label, `${c.done}/${c.total}`])].map(([label, value]) => (
                      <div key={label} className="flex flex-col min-w-0">
                        <span style={{ fontSize: 16, lineHeight: "20px", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{value}</span>
                        <span className="truncate" style={{ fontSize: 12, lineHeight: "16px", opacity: 0.85 }}>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ) : (
            <div className={"p-5 mt-1 flex flex-col gap-4"} style={{ background: T.surfaceContainer, color: T.onSurface, borderRadius: SHAPE.card }}>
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
                  <div key={label} className="flex flex-col min-w-0" style={{ background: "rgba(255,255,255,0.07)", padding: "10px 12px", borderRadius: SHAPE.row }}>
                    <span style={{ fontSize: 22, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{value}</span>
                    <span style={{ fontSize: 12, opacity: 0.85 }}>{label}</span>
                  </div>
                ))}
              </div>
              {shownStats.length > 0 && (
              <div className="flex flex-wrap" style={{ columnGap: 16, rowGap: 4, fontSize: 13 }}>
                {shownStats.map((c) => {
                  const Icon = c.Icon;
                  return (
                    <span key={c.key} className="flex items-center gap-1.5">
                      <Icon size={15} />
                      {c.done}/{c.total} {c.label}
                    </span>
                  );
                })}
              </div>
              )}
            </div>
            )}

            <SettingsSection T={T} title="Général" place={desktop ? { order: 1 } : undefined} words={`apparence couleur fond d'écran supports couleurs plateformes consoles ${desktop ? "version rota" : "vibrations"}`} query={settingsQuery}>
              <SettingRow
                T={T}
                icon={<Palette size={20} />}
                title="Couleur de l'app"
                sub={dynamic ? "Suit ton fond d'écran" : accentOf(accentKey).label}
                right={
                  <span className="flex items-center" style={{ gap: desktop ? 6 : 8, color: T.onSurfaceVariant, marginRight: -6 }}>
                    <ConsoleDot color={T.primary} size={desktop ? 18 : 24} />
                    <ChevronRight size={20} />
                  </span>
                }
                onClick={() => setShowAccent(true)}
              />
              {platformsRow}
              {desktop && aboutRow}
              {!desktop && (
                <SettingRow
                  T={T}
                  icon={<Vibrate size={20} />}
                  title="Vibrations"
                  sub="Au toucher, au glisser et à 100 %"
                  right={<Switch on={hapticsOn} T={T} />}
                  onClick={() => toggleSetting("rota-haptics", !hapticsOn, setHapticsOn)}
                />
              )}
            </SettingsSection>

            <SettingsSection T={T} title="En jouant" place={desktop ? { order: 3, gridColumn: "1 / -1" } : undefined} words="fond jaquette jeu en cours trop de jeux prévenir quatre" query={settingsQuery}>
              <SettingRow T={T} icon={<ImagePlus size={20} />} title="Jeu en grand" sub="En haut de Collection, Progression et Journal" right={<Switch on={nowBack} T={T} />} onClick={() => toggleSetting("rota-now-back", !nowBack, setNowBack)} />
              <SettingRow T={T} icon={<Gamepad2 size={20} />} title="Trop de jeux en cours" sub="Un message à partir du quatrième" right={<Switch on={tooMany} T={T} />} onClick={() => toggleSetting("rota-too-many", !tooMany, setTooMany)} />
            </SettingsSection>

            <SettingsSection T={T} title="Synchronisation" place={desktop ? { order: 4, gridColumn: "1 / -1" } : undefined} words="synchro github clé appareil téléphone mac" query={settingsQuery}>
              {syncToken ? (
                <SettingRow
                  T={T}
                  icon={<RefreshCw size={20} className={syncStatus.busy ? "sync-spin" : undefined} />}
                  title={syncStatus.error ? "Synchronisation en attente" : "Synchronisation active"}
                  sub={
                    syncStatus.error
                      ? SYNC_ERRORS[syncStatus.error]
                      : syncStatus.at
                      ? `À jour ${new Date(syncStatus.at).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${desktop ? "cliquer" : "toucher"} pour actualiser`
                      : "Première synchronisation…"
                  }
                  onClick={runSync}
                />
              ) : (
                <div className="flex flex-col gap-3" style={{ padding: desktop ? "14px 20px" : 16 }}>
                  <span style={{ fontSize: desktop ? 13 : 14, lineHeight: desktop ? "18px" : "20px", color: T.onSurfaceVariant }}>
                    Garde les mêmes données sur ton téléphone et ton {MAC ? "Mac" : "ordinateur"}, avec ton compte GitHub. À faire une fois sur chaque appareil.
                  </span>
                  <button
                    onClick={() => openLink(TOKEN_URL)}
                    className={`m3-btn press flex items-center justify-center gap-2 ${desktop ? "self-start px-3.5" : ""}`}
                    style={{ ...WIDE(desktop), background: "rgba(255,255,255,0.12)", color: T.onSurface }}
                  >
                    <ExternalLink size={18} />
                    1. Créer une clé sur GitHub
                  </button>
                  <div className="field flex items-center gap-2 min-w-0" style={{ ...FIELD(desktop), padding: desktop ? "0 4px 0 10px" : "0 8px 0 20px", background: T.surfaceContainerHighest }}>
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
                      style={{ color: T.onSurface, fontSize: desktop ? 13 : 15 }}
                    />
                    <button
                      onClick={connectSync}
                      disabled={!syncInput.trim()}
                      className="m3-btn press shrink-0 px-4"
                      style={{ ...IN_FIELD(desktop), fontSize: desktop ? 13 : 14, fontWeight: desktop ? 500 : 600, background: T.primary, color: T.onPrimary, opacity: syncInput.trim() ? 1 : 0.4 }}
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
                  title="Déconnecter cet appareil"
                  sub="Tes données restent ici, elles ne sont juste plus synchronisées"
                  onClick={disconnectSync}
                />
              )}
            </SettingsSection>

            <SettingsSection T={T} title="Données" place={desktop ? { order: 2 } : undefined} words="exporter importer sauvegarde rappel effacer supprimer" query={settingsQuery}>
              <SettingRow
                T={T}
                icon={<Download size={20} />}
                title="Exporter mes données"
                sub={`Dernière sauvegarde : ${sinceLabel(lastBackup)}`}
                onClick={handleExport}
              />
              <SettingRow
                T={T}
                icon={<Upload size={20} />}
                title="Importer une sauvegarde"
                sub={desktop ? "Ou dépose le fichier dans la fenêtre. N'écrase rien" : "Ajoute ce qui manque, n'écrase rien"}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              />
              <SettingRow
                T={T}
                danger
                icon={<Eraser size={20} />}
                title="Tout effacer"
                sub="Supprime toutes les licences de l'app"
                onClick={() => setConfirmDelete({ type: "all", label: "" })}
              />
            </SettingsSection>

            <SettingsSection T={T} title={desktop ? "Raccourcis" : "Aide"} place={desktop ? { order: 5, gridColumn: "1 / -1" } : undefined} words="aide raccourcis clavier gestes souris version rota" query={settingsQuery}>
              {desktop ? (
                <div className="grid" style={{ padding: "14px 20px", gap: "8px 24px", gridTemplateColumns: "repeat(auto-fill, minmax(max(270px, 30%), 1fr))" }}>
                  {DESKTOP_HELP.map(([keys, label]) => (
                    <span key={keys} className="flex items-center min-w-0" style={{ gap: 12, height: 22, fontSize: 12, lineHeight: "16px" }}>
                      <kbd className="shrink-0 text-center" style={{ width: 66, boxSizing: "border-box", padding: "3px 0", borderRadius: 6, fontFamily: FONT, fontSize: 12, fontWeight: 600, background: T.surfaceContainerHighest, color: T.onSurface }}>{keys}</kbd>
                      <span className="truncate" title={label} style={{ color: T.onSurfaceVariant }}>{label}</span>
                    </span>
                  ))}
                </div>
              ) : (
              <div>
                <SettingRow
                  T={T}
                  icon={<Hand size={20} />}
                  title="Gestes"
                  sub="Coche, appui long, retour"
                  right={
                    <span style={{ color: T.onSurfaceVariant, transform: openSetting === "gestures" ? "rotate(90deg)" : "none", transition: `transform 240ms ${EASE}`, display: "flex", marginRight: -6 }}>
                      <ChevronRight size={20} />
                    </span>
                  }
                  onClick={() => setOpenSetting((o) => (o === "gestures" ? null : "gestures"))}
                />
                <Collapse open={openSetting === "gestures"} ms={240}>
                  <div className="flex flex-col gap-2" style={{ padding: "0 16px 16px 72px", fontSize: 14, lineHeight: "20px", color: T.onSurfaceVariant }}>
                    {[
                      ["Toucher la coche", "à faire, en cours, puis terminé"],
                      ["Toucher un jeu", "sa fiche : statut, console, jaquette"],
                      ["Toucher une console", "ne voir que ses jeux ; « Tous » les remet ensemble"],
                      ["Appui long puis glisser", "ranger les jeux, licences, listes et consoles"],
                      ["Retour Android", "ferme le panneau ouvert, puis revient à l'accueil"],
                    ].map(([a, b]) => (
                      <span key={a}>
                        <b style={{ color: T.onSurface, fontWeight: 600 }}>{a}</b> : {b}
                      </span>
                    ))}
                  </div>
                </Collapse>
              </div>
              )}
              {!desktop && aboutRow}
            </SettingsSection>
          </main>
        </div>
      )}

      {/* Sur Android, un .json téléchargé est souvent mal reconnu et resterait grisé : pas de filtre */}
      <input ref={fileInputRef} type="file" multiple accept={desktop ? "application/json,.json" : undefined} className="hidden" onChange={handleImportFile} />
      {desktop && (
        <Sidebar
          T={T}
          rail={rail}
          onToggle={toggleRail}
          view={view}
          filter={collectionFilter}
          status={collectionStatus}
          statusCounts={statusCounts}
          all={byStatus}
          onAll={() => {
            openStatuses();
            setCollectionFilter(NONE);
            setCollectionFormat(null);
            openTab("collection");
          }}
          onStatus={(st) => {
            setByStatus(true);
            filterStatus(st);
            openTab("collection");
          }}
          onPick={openPicker}
          playing={playingCard}
          groups={collectionGroups}
          onConsoleMenu={menuConsole}
          onOrder={orderConsoles}
          total={collection.length}
          stats={stats}
          missingCount={missingCount}
          onCollection={(name) => {
            toTop();
            setCollectionFilter(!name ? NONE : [name]);
            if (!name) setByStatus(false), setCollectionStatus(null), setCollectionFormat(null);
            openTab("collection");
          }}
          onProgress={() => openTab("home")}
          onJournal={() => openTab("journal")}
          finished={journal.filter((e) => yearOf(e) === new Date().getFullYear()).length}
          onMissing={() => setShowMissing(true)}
          onSettings={openSettings}
          sync={syncToken ? (syncStatus.error ? "Synchronisation en attente" : syncStatus.busy ? "Synchronisation…" : "Synchronisé") : null}
        />
      )}
      {!desktop && view !== "settings" && <FloatingNav tab={tab} onTab={goTab} onAdd={view === "collection" ? openAddSheet : view === "journal" ? openAddJournal : page ? () => openAddGame(page.id) : openNewFranchise} addLabel={view === "collection" ? "Ajouter des jeux" : view === "journal" ? "Ajouter au journal" : page ? "Ajouter un jeu" : "Nouvelle licence"} T={T} />}

      {/* Ajout ou modification d'un jeu de la collection */}
      <Overlay open={!!collectionSheet} onClose={closeSheets} T={T} kind="sheet" page={!!collectionSheet && !!collectionSheet.id}>
        {collectionSheet &&
          (collectionSheet.id ? (
            <GameSheet
              key={collectionSheet.key}
              leave={leaveSheet}
              initial={collectionSheet}
              status={links.statuses.get(collectionSheet.id)}
              items={collection}
              consoles={consoleNames}
              licence={licenceOf(collectionSheet.id)}
              onLicence={() => {
                const { id } = licenceOf(collectionSheet.id);
                closeSheets();
                shutCase();
                openTab("home");
                setSelectedFid(id);
              }}
              T={T}
              onSave={saveCollectionSheet}
              onDelete={deleteFromCollection}
              onClose={() => setCollectionSheet(null)}
            />
          ) : (
            <CollectionSheet
              key={collectionSheet.key}
              initial={collectionSheet}
              items={collection}
              consoles={consoleNames}
              T={T}
              onSave={saveCollectionSheet}
              onImport={(file) => {
                setCollectionSheet(null);
                if (file) importFiles([file]);
                else fileInputRef.current && fileInputRef.current.click();
              }}
              onClose={() => setCollectionSheet(null)}
            />
          ))}
      </Overlay>

      {/* Couleur de l'app */}
      <Overlay open={showAccent} onClose={() => setShowAccent(false)} T={T} kind="sheet">
        {showAccent && (
          <AccentSheet
            T={T}
            value={accentKey}
            wallpaper={!!wallpaper}
            dynamic={dynamic}
            onWallpaper={() => toggleSetting("rota-follow-wallpaper", !followWallpaper, setFollowWallpaper)}
            onPick={selectAccent}
            onClose={() => setShowAccent(false)}
          />
        )}
      </Overlay>

      {/* Ajout ou modification d'un jeu fini */}
      <Overlay open={!!journalSheet} onClose={closeSheets} T={T} kind="sheet" page={!!journalSheet && !!journalSheet.id}>
        {journalSheet &&
          (journalSheet.id ? (
            <JournalGameSheet key={journalSheet.key} shown={journalItem(journalSheet).cover} leave={leaveSheet} initial={journalSheet} listName={(lists.find((l) => l.id === journalSheet.list) || {}).name} T={T} onSave={saveJournalSheet} onDelete={deleteFromJournal} onClose={() => setJournalSheet(null)} />
          ) : (
            <JournalSheet key={journalSheet.key} initial={journalSheet} collection={collection} taken={journalSheet.list ? (lists.find((l) => l.id === journalSheet.list) || { items: NONE }).items : journal} T={T} onSave={saveJournalSheet} onQuick={(x, where) => addToJournal(where, [x])} onClose={() => setJournalSheet(null)} />
          ))}
      </Overlay>

      {/* Nouvelle liste, ou son nom */}
      <Overlay open={!!listSheet} onClose={() => setListSheet(null)} T={T} kind="sheet">
        {listSheet && <ListSheet key={listSheet.id || "new"} initial={listSheet} T={T} onSave={saveList} onDelete={deleteList} onClose={() => setListSheet(null)} />}
      </Overlay>

      {/* Supports : en ajouter, choisir leur couleur */}
      <Overlay open={showSupports} onClose={() => setShowSupports(false)} T={T} kind="sheet">
        {showSupports && <SupportsSheet T={T} start={typeof showSupports === "string" ? showSupports : null} onMenu={setInMenu} collection={collection} franchises={franchises} onSave={saveSupports} onClose={() => setShowSupports(false)} />}
      </Overlay>

      {/* Jeux « PS4/PS5 » : choisir la console de chacun */}
      <Overlay open={showSort} onClose={() => setShowSort(false)} T={T} kind="sheet">
        {showSort && <SortSheet T={T} games={unsorted} onSave={sortGames} onClose={() => setShowSort(false)} />}
      </Overlay>

      {/* Quel jeu possédé lancer */}
      <Overlay open={playPicker} onClose={() => setPlayPicker(false)} T={T} kind="sheet">
        {playPicker && (
          <PlayPicker
            items={collection.filter((g) => !notOwned(g))}
            statuses={links.statuses}
            startGroup={oneConsole}
            T={T}
            onPlay={(g) => {
              setPlayPicker(false);
              changeOwned(g, "playing", `« ${g.name} » est en cours`);
            }}
            onClose={() => setPlayPicker(false)}
          />
        )}
      </Overlay>

      <Overlay open={!!leftDone} onClose={keepDone} T={T}>
        {leftDone && (
          <Ask
            T={T}
            cover={leftDone.cover}
            name={leftDone.gone > 1 ? "" : leftDone.names[0]}
            title={leftDone.gone > 1 ? `${leftDone.gone} jeux retirés du Journal` : "Retiré du Journal"}
            text={`${leftDone.gone === 1 ? (leftDone.cover ? "Il est" : `« ${leftDone.names[0]} » est`) : leftDone.names.length === leftDone.gone ? "Ils sont" : leftDone.names.length > 1 ? `${leftDone.names.length} d'entre eux sont` : `« ${leftDone.names[0]} » est`} toujours ${leftDone.names.length > 1 ? "marqués" : "marqué"} « Terminé ».\nOn ${leftDone.names.length > 1 ? "les" : "le"} garde comme ça ?`}
            answers={[
              [
                "Remettre à faire",
                () => {
                  changeStatuses(leftDone.names.map((name) => [{ name }, "todo"]));
                  offerUndo(backTo(leftDone.before), leftDone.names.length > 1 ? `${leftDone.names.length} jeux : à faire` : `« ${leftDone.names[0]} » : à faire`);
                  setLeftDone(null);
                },
                "tonal",
              ],
              [leftDone.names.length > 1 ? "Garder terminés" : "Garder terminé", keepDone, "primary"],
            ]}
          />
        )}
      </Overlay>

      <Overlay open={!!wall} onClose={() => setWall(null)} T={T} kind="sheet">
        {wall && <WallSheet key={wall.year} year={wall.year} items={wall.items} T={T} onClose={() => setWall(null)} />}
      </Overlay>

      <ContextMenu menu={menu} onClose={() => setMenu(null)} T={T} />
      {dropping && (
        <div className="flex items-center justify-center" style={{ position: "fixed", inset: 10, zIndex: 99, pointerEvents: "none", borderRadius: 16, border: `2px solid ${T.primary}`, background: glass(T.surface, 0.8), fontSize: 16, fontWeight: 600 }}>
          Dépose ta sauvegarde pour l'importer
        </div>
      )}

      {/* Jeux des licences qui ne sont pas dans la collection */}
      <Overlay open={showMissing} onClose={() => setShowMissing(false)} T={T} kind="sheet">
        <div className="flex flex-col px-4 pt-2">
          <SheetTitle style={{ marginBottom: 0, padding: "0 8px" }}>Il me manque</SheetTitle>
          <span className="px-2" style={{ fontSize: desktop ? 13 : 14, lineHeight: desktop ? "18px" : "20px", color: T.onSurfaceVariant, margin: "4px 0 8px" }}>
            {missingCount ? "Les jeux de tes licences qui ne sont pas dans ta collection. Les licences en pause n'y sont pas." : "Tu as tous les jeux de tes licences."}
          </span>
          {collection.some((g) => g.want) && (
            <button
              onClick={() => {
                setShowMissing(false);
                setCollectionQuery("");
                leaveStatuses();
                setCollectionFormat(null);
                setCollectionFilter([BUY]);
                openTab("collection");
              }}
              className="m3-btn flex items-center text-left"
              style={{ gap: 12, minHeight: desktop ? 40 : 56, padding: desktop ? "0 10px" : "0 16px", borderRadius: desktop ? SHAPE.mac : SHAPE.card, background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, fontSize: desktop ? 13 : 15 }}
            >
              <ShoppingBag size={20} color={BUY_BG} />
              <span className="flex-1">Mes jeux à acheter</span>
              <span style={{ color: T.onSurfaceVariant }}>{collection.filter((g) => g.want).length}</span>
              <ChevronRight size={18} color={T.onSurfaceVariant} />
            </button>
          )}
          {missing.map(({ f, games }) => (
            <div key={f.id} className="flex flex-col" style={{ gap: 2, marginTop: 12 }}>
              <span className="px-2" style={{ fontSize: 14, fontWeight: 600, color: licColor(f, T).accent, marginBottom: 6 }}>{f.name}</span>
              {games.map((g, i) => (
                <div
                  key={g.id}
                  className="flex items-center min-w-0"
                  style={{
                    minHeight: desktop ? 40 : 56,
                    gap: desktop ? 6 : 4,
                    padding: desktop ? "4px 5px 4px 12px" : "6px 6px 6px 16px",
                    background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh,
                    borderRadius: groupShape(desktop, i === 0, i === games.length - 1),
                  }}
                >
                  <span className="flex-1 min-w-0" style={{ fontSize: desktop ? 13 : 15, lineHeight: "20px", overflowWrap: "anywhere" }}>{g.name}</span>
                  <button onClick={() => setOwn(f.id, g.id, "yes")} className="m3-btn shrink-0 px-3" style={{ ...BUTTON(desktop), color: T.primary }}>
                    Je l'ai ailleurs
                  </button>
                  <button
                    onClick={() => addMissing(f, g)}
                    aria-label={`Ajouter ${g.name} à la collection`}
                    className="m3-btn morph shrink-0 flex items-center justify-center"
                    title={desktop ? "Ajouter à la collection" : undefined}
                    style={{ ...ICON_BUTTON(desktop), background: T.primaryContainer, color: T.onPrimaryContainer }}
                  >
                    <Plus size={22} />
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Overlay>

      {/* Feuille de modification (élément ou licence) */}
      <Overlay open={!!sheet} onClose={closeSheets} T={T} kind="sheet" page={!!sheet && sheet.type === "editGame"}>
        {sheet && sheet.type === "editGame" && (
          <LicenceGameSheet
            key={sheet.gid}
            leave={leaveSheet}
            initial={{ ...sheet.game, look: sheet.look }}
            licence={sheetFranchise ? sheetFranchise.name : ""}
            family={
              sheetFranchise && !page
                ? {
                    ...familyOf(sheetFranchise),
                    onOpen: () => {
                      closeSheets();
                      openLicence(sheet.fid);
                    },
                  }
                : null
            }
            T={T}
            onSave={saveLicenceGame}
            onDelete={() => {
              setSheet(null);
              setConfirmDelete({ type: "game", franchiseId: sheet.fid, gameId: sheet.gid, label: sheet.game.name });
            }}
            onClose={() => setSheet(null)}
          />
        )}
        {sheet && sheet.type !== "editGame" && (
          <div className="flex flex-col gap-3 px-6 pt-2">
            <SheetTitle>{{ new: "Nouvelle licence", rename: "Modifier la licence", addGame: "Ajouter à la licence" }[sheet.type]}</SheetTitle>
            {sheet.type === "addGame" && sheetFranchise && <span style={{ fontSize: desktop ? 12 : 14, color: T.onSurfaceVariant, marginTop: -12 }}>{sheetFranchise.name}</span>}
            {sheet.type === "addGame" && (
              <>
                {shownStats.length > 0 && <Choices T={T} value={newCat} onPick={(v) => setNewGameCategory((x) => ({ ...x, [sheet.fid]: v }))} options={CATEGORIES.map((c) => [c.key, c.label])} />}
                <Field value={newName} onChange={(v) => setNewGameInputs((x) => ({ ...x, [sheet.fid]: v }))} placeholder={ADD_PLACEHOLDER[newCat]} T={T} autoFocus onEnter={commitSheet} />
                {newName.trim() && sheetFranchise && sheetFranchise.games.some((g) => g.name.trim().toLowerCase() === newName.trim().toLowerCase()) ? (
                  <span className="px-1" style={{ fontSize: 13, color: "#FFCC80" }}>Déjà présent dans cette licence</span>
                ) : sheet.added && !newName.trim() ? (
                  <span className="px-1 flex items-center" style={{ gap: 6, fontSize: 13, color: T.success }}>
                    <Check size={16} />« {sheet.added} » ajouté. Tu peux continuer.
                  </span>
                ) : null}
                {newCat === "jeux" && (
                  <>
                    <FieldLabel T={T}>Console</FieldLabel>
                    <PlatformChips value={newGamePlatform[sheet.fid] || ""} onPick={(v) => setNewGamePlatform((x) => ({ ...x, [sheet.fid]: v }))} T={T} />
                  </>
                )}
                <Field icon={<Link2 size={18} color={T.onSurfaceVariant} className="shrink-0" />} value={newGameLink[sheet.fid] || ""} onChange={(v) => setNewGameLink((x) => ({ ...x, [sheet.fid]: v }))} placeholder="Lien (optionnel)" T={T} onEnter={commitSheet} />
              </>
            )}
            {sheet.type !== "addGame" && <Field value={editName} onChange={setEditName} placeholder={sheet.type === "new" ? "Nom (ex. : Devil May Cry)" : "Nom"} T={T} autoFocus={desktop} onEnter={commitSheet} />}
            {sheet.type === "new" && suggestions.length > 0 && (
              <>
                <FieldLabel T={T}>Depuis ta collection</FieldLabel>
                <div className={desktop ? "flex flex-wrap" : "no-scrollbar flex overflow-x-auto"} style={desktop ? { gap: 6 } : { gap: 8, margin: "0 -24px", padding: "0 24px" }}>
                  {suggestions.map((x) => {
                    const on = !!series && series.key === x.key;
                    return (
                      <button
                        key={x.key}
                        onClick={() => pickSeries(x)}
                        aria-pressed={on}
                        className="m3-btn morph shrink-0 flex items-center"
                        style={{ ...BUTTON(desktop), gap: 6, padding: desktop ? "0 12px" : "0 14px", background: on ? T.primary : desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, color: on ? T.onPrimary : T.onSurface }}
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
                          style={{ minHeight: desktop ? 34 : 48, gap: desktop ? 10 : 12, padding: desktop ? "4px 10px" : "6px 14px", background: desktop ? T.surfaceContainerHighest : T.surfaceContainerHigh, borderRadius: groupShape(desktop, i === 0, i === series.games.length - 1) }}
                        >
                          <span className="shrink-0 flex items-center justify-center" style={{ width: desktop ? 16 : 22, height: desktop ? 16 : 22, borderRadius: 11, background: on ? T.primary : "transparent", color: T.onPrimary, border: `${desktop ? 1 : 2}px solid ${on ? T.primary : T.outline}`, boxSizing: "border-box" }}>
                            {on && <Check size={desktop ? 14 : 18} />}
                          </span>
                          <span className="flex-1 min-w-0" style={{ fontSize: desktop ? 13 : 15, lineHeight: "20px", color: on ? T.onSurface : T.onSurfaceVariant, overflowWrap: "anywhere" }}>{g.name}</span>
                          {g.console && <Tag T={T} look={consoleColor(g.console)} column title={g.console}>{g.console}</Tag>}
                        </button>
                      );
                    })}
                    <span className="px-1" style={{ fontSize: desktop ? 12 : 13, lineHeight: "18px", color: T.onSurfaceVariant, marginTop: 6 }}>Une fois la licence créée, {desktop ? "fais glisser un jeu" : "reste appuyé sur un jeu"} pour le mettre dans le bon ordre.</span>
                  </div>
                )}
              </>
            )}
            {(sheet.type === "rename" || (sheet.type === "new" && !series)) && (
              <>
                <FieldLabel T={T} style={{ marginTop: 8 }}>Couleur de la licence</FieldLabel>
                <div className="grid gap-y-3" style={{ gridTemplateColumns: `repeat(${desktop ? 9 : 5}, minmax(0, 1fr))`, justifyItems: "center", marginTop: desktop ? 4 : 0 }}>
                  {[...LIC_COLORS, { key: "neutre", label: "Neutre", accent: T.primary, on: T.onPrimary, card: T.surfaceContainerHighest }].map((c) => {
                    const on = editColor === c.key;
                    return (
                      <button key={c.key} onClick={() => setEditColor(c.key)} aria-label={c.label} title={desktop ? c.label : undefined} className="press flex flex-col items-center gap-1">
                        <span
                          className="flex items-center justify-center rounded-full"
                          style={{
                            width: desktop ? 24 : 40,
                            height: desktop ? 24 : 40,
                            background: c.key === "neutre" ? T.surfaceContainerHighest : c.accent,
                            border: c.key === "neutre" ? `2px solid ${T.primary}` : "none",
                            boxSizing: "border-box",
                            color: c.key === "neutre" ? T.primary : c.on,
                            boxShadow: on ? `0 0 0 3px ${T.surfaceContainer}, 0 0 0 5px ${c.accent}` : "none",
                          }}
                        >
                          {on && <Check size={desktop ? 14 : 18} />}
                        </span>
                        <span style={{ display: desktop ? "none" : undefined, fontSize: 11, color: on ? T.onSurface : T.onSurfaceVariant }}>{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            <div className="flex items-center justify-end gap-2 pt-3">
              {sheet.type === "rename" && (
                <>
                  <Btn
                    T={T}
                    kind="danger"
                    onClick={() => {
                      setSheet(null);
                      setConfirmDelete({ type: "franchise", franchiseId: sheet.fid, label: sheetFranchise ? sheetFranchise.name : editName });
                    }}
                    
                  >
                    Supprimer
                  </Btn>
                  <span className="flex-1" />
                </>
              )}
              <Btn T={T} onClick={() => setSheet(null)}>{sheet.type === "addGame" && sheet.added ? "Terminé" : "Annuler"}</Btn>
              <Btn T={T} kind="primary" onClick={commitSheet} disabled={!(sheet.type === "addGame" ? newName : editName).trim()}>
                {{ new: "Créer", addGame: "Ajouter" }[sheet.type] || "Enregistrer"}
              </Btn>
            </div>
          </div>
        )}
      </Overlay>

      {/* Barre Annuler, même au-dessus d'une boîte ouverte */}
      {undo && createPortal(
        <div
          key={undo.key}
          className={`rota-root ${desktop ? "desk" : ""}`}
          style={{
            position: "fixed",
            left: desktop ? sideW + 16 : 16,
            right: 16,
            bottom: `calc(${desktop || view === "settings" ? 16 : NAV_H + 28}px + env(safe-area-inset-bottom))`,
            zIndex: 85,
            display: "flex",
            justifyContent: desktop ? "flex-end" : "center",
            pointerEvents: "none",
            fontFamily: FONT,
          }}
        >
          <div
            className="flex items-center gap-2"
            style={{
              pointerEvents: "auto",
              width: "100%",
              maxWidth: desktop ? 360 : 448,
              minHeight: desktop ? 40 : 48,
              borderRadius: desktop ? SHAPE.macCard : SHAPE.card,
              background: T.surfaceContainerHighest,
              color: T.onSurface,
              border: `1px solid ${T.outlineVariant}`,
              padding: "4px 4px 4px 16px",
              boxShadow: "0 6px 20px rgba(0,0,0,0.5)",
              animation: `snackIn 180ms ${EASE}`,
            }}
          >
            <span className="flex-1 min-w-0 truncate" style={{ fontSize: desktop ? 13 : 14, lineHeight: "20px" }}>
              {undo.label}
            </span>
            {undo.restore && (
              <button onClick={doUndo} className="m3-btn shrink-0" style={{ ...BUTTON(desktop), padding: "0 12px", color: T.primary }}>
                {undo.action || "Annuler"}
              </button>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Journal : les mêmes tris et filtres, et l'avancement pour une liste */}
      <Overlay open={!!journalFilters} onClose={() => setJournalFilters(null)} T={T} kind="sheet">
        <div className="flex flex-col px-6 pt-2">
          <SheetTitle style={{ marginBottom: desktop ? 8 : 16 }}>Trier et filtrer</SheetTitle>
          <FieldLabel T={T} style={{ marginBottom: 8 }}>Trier les jeux</FieldLabel>
          <div style={{ marginBottom: 18 }}>
            {journalFilters === "list" ? (
              <Choices T={T} cols={3} label="Tri" value={journalSort} onPick={sortJournal} options={JOURNAL_SORTS} />
            ) : (
              <Choices T={T} cols={3} label="Tri" value={journalSort === "date" || journalSort === "status" ? (journalOldest ? "oldest" : "recent") : journalSort} onPick={sortJournal} options={[["recent", "Récents"], ["oldest", "Anciens"], ...JOURNAL_SORTS.slice(1, 4)]} />
            )}
          </div>
          {journalFilters === "list" && (
            <>
              <FieldLabel T={T} style={{ marginBottom: 8 }}>Avancement</FieldLabel>
              <div style={{ marginBottom: 18 }}>
                <Choices T={T} cols={3} label="Avancement" value={journalStatus} onPick={setJournalStatus} options={[[null, "Tous"], ...STATUSES.map((st) => [st, STATUS_LABEL[st]])]} />
              </div>
            </>
          )}
          <FieldLabel T={T} style={{ marginBottom: 8 }}>Format</FieldLabel>
          <Choices T={T} cols={3} label="Format" value={journalFormat} onPick={setJournalFormat} options={[[null, "Tous"], ...FORMATS.map((x) => [x, x])]} />
          {(journalLayout || collectionLayout) === "shelf" && shelfChoice}
        </div>
      </Overlay>

      {/* Collection : tri et format */}
      <Overlay open={showFilters} onClose={() => setShowFilters(false)} T={T} kind="sheet">
        <div className="flex flex-col px-6 pt-2">
          <SheetTitle style={{ marginBottom: desktop ? 8 : 16 }}>Trier et filtrer</SheetTitle>
          <FieldLabel T={T} style={{ marginBottom: 8 }}>Trier les jeux</FieldLabel>
          <div style={{ marginBottom: 18 }}>
            <Choices T={T} cols={3} label="Tri" value={collectionSort} onPick={sortCollection} options={SORTS} />
          </div>
          <FieldLabel T={T} style={{ marginBottom: 8 }}>Format</FieldLabel>
          <Choices T={T} cols={3} label="Format" value={collectionFormat} onPick={setCollectionFormat} options={[[null, "Tous"], ...FORMATS.map((x) => [x, x])]} />
          {collectionLayout === "shelf" && shelfChoice}
        </div>
      </Overlay>

      {/* Affichage et tri */}
      <Overlay open={showOptions} onClose={() => setShowOptions(false)} T={T} kind="sheet">
        <div className="flex flex-col px-6 pt-2">
          <SheetTitle style={{ marginBottom: desktop ? 8 : 16 }}>Trier et filtrer</SheetTitle>
          <FieldLabel T={T} style={{ marginBottom: 8 }}>Trier les licences</FieldLabel>
          <div style={{ marginBottom: 12 }}>
            <Choices T={T} cols={3} label="Tri" value={sortMode} onPick={setSortMode} options={["manual", "alpha", "completion"].map((k) => [k, SORT_LABELS[k]])} />
          </div>
          {[
            { label: "Masquer les terminés", sub: "Cache les éléments déjà finis", on: hideCompleted, onClick: () => setHideCompleted((h) => !h) },
            { label: "Mode compact", sub: "Des jaquettes plus petites", on: compact, onClick: toggleCompact },
          ].map((r) => (
            <button key={r.label} onClick={r.onClick} className="m3-btn flex items-center gap-4 text-left" style={{ borderRadius: desktop ? SHAPE.mac : SHAPE.card, minHeight: desktop ? 46 : 64, padding: "0 4px", color: T.onSurface }}>
              <span className="flex flex-col flex-1 min-w-0">
                <span style={{ fontSize: desktop ? 13 : 16 }}>{r.label}</span>
                <span style={{ fontSize: desktop ? 12 : 13, color: T.onSurfaceVariant }}>{r.sub}</span>
              </span>
              <Switch on={r.on} T={T} />
            </button>
          ))}
        </div>
      </Overlay>

      {/* Confirmation de suppression */}
      <Overlay open={!!confirmDelete} onClose={() => setConfirmDelete(null)} T={T}>
        {confirmDelete && (
          <Ask
            T={T}
            cover={deletePic(confirmDelete)}
            name={confirmDelete.label}
            title={confirmDelete.type === "all" ? "Tout effacer ?" : confirmDelete.type === "franchise" ? "Supprimer la licence ?" : "Supprimer ?"}
            text={
              confirmDelete.type === "all"
                ? `Toutes tes licences et leur contenu seront supprimés${syncToken ? ", sur tous tes appareils synchronisés" : ""}. Exporte une sauvegarde avant si tu veux pouvoir les récupérer.`
                : `« ${confirmDelete.label} » sera supprimé${confirmDelete.type === "franchise" ? "e avec tout son contenu" : ""}. Tu auras quelques secondes pour annuler.`
            }
            answers={[
              ["Annuler", () => setConfirmDelete(null), "tonal"],
              ["Supprimer", confirmDeleteNow, "danger"],
            ]}
          />
        )}
      </Overlay>
    </div>
    </Rail.Provider>
    </Desktop.Provider>
  );
}
