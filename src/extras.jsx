// Les petits plus : fond du jeu en cours, boîte qui se range quand un jeu est fini, mur de l'année.
import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { coverUrl, loadCovers, useCover } from "./covers.js";
import { Trophy } from "./icons.jsx";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

async function picture(url) {
  const img = new Image();
  if (/^http/.test(url)) img.crossOrigin = "anonymous";
  img.src = url;
  await img.decode();
  return img;
}
// Comme object-fit: cover
function fill(pen, img, x, y, w, h, top = 0.5) {
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const [sw, sh] = [w / k, h / k];
  pen.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * top, sw, sh, x, y, w, h);
}

// --- Trophée débloqué, comme sur console ---
export function TrophyToast({ title, name, sub, platinum, onDone }) {
  const done = useRef(null);
  done.current = onDone;
  useEffect(() => {
    const t = setTimeout(() => done.current(), 4200);
    return () => clearTimeout(t);
  }, []);
  const metal = platinum ? "linear-gradient(140deg, #F4FAFF, #A9C9EA 45%, #E6F2FF 60%, #7FA6D0)" : "linear-gradient(140deg, #FFF1B8, #E7B12F 45%, #FFE28A 60%, #B97F12)";
  return createPortal(
    <div role="status" data-trophy style={{ position: "fixed", zIndex: 95, left: "50%", top: "calc(14px + env(safe-area-inset-top))", maxWidth: "min(420px, calc(100vw - 24px))", display: "flex", alignItems: "center", gap: 13, padding: "9px 24px 9px 10px", borderRadius: 34, overflow: "hidden", background: "rgba(24,24,28,0.92)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", boxShadow: "0 0 0 1px rgba(255,255,255,0.12), 0 14px 44px rgba(0,0,0,0.6)", color: "#fff", pointerEvents: "none", animation: "trophyIn 4200ms ease both" }}>
      <span style={{ position: "relative", flexShrink: 0, width: 48, height: 48, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", background: metal, color: platinum ? "#24415F" : "#5A3A00" }}>
        <Trophy size={28} />
        <span style={{ position: "absolute", top: -8, bottom: -8, left: 0, width: 16, background: "rgba(255,255,255,0.75)", filter: "blur(4px)", animation: "trophyShine 2600ms ease 500ms both" }} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span style={{ fontSize: 12, lineHeight: "16px", fontWeight: 650, color: platinum ? "#CFE4F8" : "#FFD766" }}>{title}</span>
        <span style={{ fontSize: 16, lineHeight: "21px", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>
        {sub && <span style={{ fontSize: 12, lineHeight: "16px", color: "rgba(255,255,255,0.7)" }}>{sub}</span>}
      </span>
    </div>,
    document.querySelector(".rota-root") || document.body
  );
}

// --- Jeu fini : la boîte se referme, puis part se ranger dans le Journal ---
const EDGE = 20;
export function FinishFly({ from, cover, color, wide, onDone }) {
  const [W, H] = wide ? [176, 157] : [132, 176]; // les boîtes DS et 3DS sont plus larges que hautes
  const url = useCover(cover);
  const box = useRef(null);
  const face = useRef(null);
  const edge = useRef(null);
  const done = useRef(null);
  done.current = onDone;
  useLayoutEffect(() => {
    const goal = document.querySelector("[data-goal=journal]");
    if (still() || !box.current.animate || !goal) return done.current();
    const to = goal.getBoundingClientRect();
    const [sx, sy] = [from.left + from.width / 2, from.top + from.height / 2];
    // La boîte s'ouvre là où on a touché, sans sortir de l'écran
    const mx = Math.min(window.innerWidth - W / 2 - 16, Math.max(W / 2 + 16, sx));
    const my = Math.min(window.innerHeight - H / 2 - 16, Math.max(H / 2 + 16, sy - 18));
    const [ex, ey] = [to.left + Math.min(to.width / 2, 28), to.top + to.height / 2];
    const at = (x, y, s, r = 0) => `translate3d(${x - W / 2}px, ${y - H / 2}px, 0) scale(${s}) rotate(${r}deg)`;
    const shut = (W - EDGE) / 2; // fermée, la boîte n'est plus qu'une tranche : on la garde centrée
    const ms = 1150;
    const runs = [
      box.current.animate(
        [
          { transform: at(sx, sy, Math.max(0.2, from.width / W)), opacity: 1, easing: "cubic-bezier(0.2,0,0,1)" },
          { transform: at(mx, my, 1.04), opacity: 1, offset: 0.2, easing: "ease-in-out" },
          { transform: at(mx + shut, my, 1), opacity: 1, offset: 0.52, easing: "cubic-bezier(0.5,0,0.75,0.4)" },
          { transform: at((mx + ex) / 2 + shut * 0.5, my + (ey - my) * 0.32, 0.72, ex < mx ? -10 : 10), opacity: 1, offset: 0.76, easing: "cubic-bezier(0.25,0.4,0.5,1)" },
          { transform: at(ex, ey, 0.12, 0), opacity: 0.2 },
        ],
        { duration: ms, fill: "both" }
      ),
      face.current.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(0deg)", offset: 0.2, easing: "cubic-bezier(0.4,0,0.6,1)" }, { transform: "rotateY(90deg)", offset: 0.5 }, { transform: "rotateY(90deg)" }], { duration: ms, fill: "both" }),
      edge.current.animate([{ transform: "scaleX(0.15)" }, { transform: "scaleX(0.15)", offset: 0.2, easing: "cubic-bezier(0.4,0,0.6,1)" }, { transform: "scaleX(1)", offset: 0.5 }, { transform: "scaleX(1)" }], { duration: ms, fill: "both" }),
    ];
    let here = true;
    runs[0].finished
      .then(() => {
        if (!here) return;
        goal.animate([{ transform: "scale(1)" }, { transform: "scale(1.16)" }, { transform: "scale(1)" }], { duration: 340, easing: "cubic-bezier(0.2,0,0,1)" });
        done.current(true);
      })
      .catch(() => {});
    return () => {
      here = false;
      runs.forEach((r) => r.cancel());
    };
  }, []);
  return createPortal(
    <div ref={box} data-fly aria-hidden="true" style={{ position: "fixed", left: 0, top: 0, width: W, height: H, zIndex: 80, pointerEvents: "none", perspective: 900, filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.5))", willChange: "transform" }}>
      <div ref={edge} style={{ position: "absolute", left: 0, top: 0, width: EDGE, height: H, transformOrigin: "0 50%", borderRadius: "3px 0 0 3px", background: `linear-gradient(90deg, rgba(255,255,255,0.3), transparent 40%, rgba(0,0,0,0.3)), linear-gradient(${color} 18%, #2A2A2E 18%)` }} />
      <div ref={face} style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 50%", borderRadius: 8, background: url ? `center / cover url("${url}")` : color }} />
    </div>,
    document.body
  );
}

// --- Mur de l'année : toutes les jaquettes dans une seule image ---
const rest = (total, cols) => (total % cols || cols) / cols;
export async function drawWall({ title, sub, items, font, colors }) {
  await Promise.race([loadCovers(items.map((x) => x.cover)), new Promise((r) => setTimeout(r, 8000))]);
  await Promise.all([700, 500].map((w) => document.fonts.load(`${w} 40px ${font}`))).catch(() => {});
  const S = 1440;
  const pad = 64;
  const gap = 14;
  // Autour d'un carré, le nombre de colonnes qui remplit le mieux la dernière rangée
  const near = Math.ceil(Math.sqrt(items.length * 1.05));
  const cols = [near, near + 1, near - 1].map((n) => Math.max(3, Math.min(10, n))).reduce((best, n) => (rest(items.length, n) > rest(items.length, best) ? n : best));
  const w = (S - 2 * pad - gap * (cols - 1)) / cols;
  const h = (w * 4) / 3;
  const rows = Math.ceil(items.length / cols);
  const top = 250;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = Math.round(top + rows * (h + gap) - gap + pad);
  const pen = c.getContext("2d");
  pen.fillStyle = "#0B0B0D";
  pen.fillRect(0, 0, c.width, c.height);
  pen.textBaseline = "alphabetic";
  pen.fillStyle = "#fff";
  pen.font = `700 118px ${font}`;
  pen.fillText(title, pad - 5, 152);
  pen.fillStyle = "rgba(255,255,255,0.66)";
  pen.font = `500 33px ${font}`;
  pen.fillText(sub, pad, 206, S - 2 * pad);
  for (let i = 0; i < items.length; i++) {
    const row = Math.floor(i / cols);
    // Dernière rangée incomplète : centrée
    const inRow = Math.min(cols, items.length - row * cols);
    const x = pad + (i % cols) * (w + gap) + ((cols - inRow) * (w + gap)) / 2;
    const y = top + row * (h + gap);
    pen.save();
    pen.beginPath();
    pen.roundRect(x, y, w, h, Math.max(8, w * 0.07));
    pen.clip();
    const url = coverUrl(items[i].cover);
    const img = url && (await picture(url).catch(() => null));
    if (img) {
      const ratio = img.naturalWidth / img.naturalHeight;
      if (ratio > 0.9 || ratio < 0.62) {
        // Image carrée ou très haute : entière, sur sa propre version floue
        pen.filter = "blur(16px) brightness(0.5)";
        fill(pen, img, x - 20, y - 20, w + 40, h + 40);
        pen.filter = "none";
        const k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        pen.drawImage(img, x + (w - img.naturalWidth * k) / 2, y + (h - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
      } else fill(pen, img, x, y, w, h);
    } else {
      pen.fillStyle = colors[i % colors.length];
      pen.fillRect(x, y, w, h);
      pen.fillStyle = "#fff";
      const size = Math.max(15, w * 0.105);
      pen.font = `700 ${size}px ${font}`;
      const lines = [];
      for (const word of items[i].name.split(" ")) {
        const last = lines[lines.length - 1];
        if (last && pen.measureText(`${last} ${word}`).width < w - 24) lines[lines.length - 1] = `${last} ${word}`;
        else lines.push(word);
      }
      lines.slice(0, 6).forEach((l, k) => pen.fillText(l, x + 12, y + 14 + size * (k + 1) * 1.18, w - 24));
    }
    pen.restore();
  }
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("image"))), "image/jpeg", 0.92));
}

// --- Les étagères : le fond, la planche ---
export const SHELF_LOOKS = [
  ["plain", "Simple"],
  ["wood", "Bois"],
  ["metal", "Métal"],
  ["glass", "Verre"],
];
export const shelfLook = (look, T) =>
  ({
    wood: {
      back: "repeating-linear-gradient(91deg, rgba(0,0,0,0.16) 0 1px, transparent 1px 9px, rgba(255,220,180,0.05) 9px 10px, transparent 10px 23px), linear-gradient(#3A2416, #56371F)",
      board: "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 34px), linear-gradient(#B98455, #855733)",
    },
    metal: {
      back: "repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 3px), linear-gradient(#25272B, #3A3D43)",
      board: "linear-gradient(#DDE0E4, #8B9097 55%, #6E737A)",
    },
    glass: {
      back: "linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.07) 30% 42%, transparent 42% 50%, rgba(255,255,255,0.04) 50% 54%, transparent 54%), linear-gradient(rgba(140,190,220,0.10), rgba(140,190,220,0.20))",
      board: "linear-gradient(rgba(225,245,255,0.75), rgba(150,205,235,0.30))",
      ring: "inset 0 0 0 1px rgba(190,225,245,0.22)",
    },
  })[look] || { back: `linear-gradient(${T.surfaceContainerLow}, ${T.surfaceContainer})`, board: T.surfaceContainerHighest };
