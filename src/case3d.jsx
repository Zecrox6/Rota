// La boîte d'un jeu, en 3D : elle sort de l'étagère, se tourne, puis s'ouvre sur son disque, sa carte ou sa cartouche.
// Tout passe par des transformations CSS : la carte graphique fait le travail, React ne redessine rien pendant le mouvement.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CloudDownload } from "./icons.jsx";
import { placesOf } from "./supports.js";

const TURN = "cubic-bezier(0.25,1.12,0.4,1)"; // arrive un rien trop loin, puis se pose
const OUT = "cubic-bezier(0.2,0.7,0.2,1)";
const DEEP = 2300; // distance de l'œil

// Chaque famille : proportions (largeur et épaisseur pour une hauteur de 1), plastique dehors et dedans, contenu
// Boîte PS4, PS5 et Xbox : 17 × 13,5 × 1,4 cm. Boîte Switch : 17 × 10,5 × 1,1 cm
const DISC = { w: 0.79, d: 0.082, media: "disc", band: true };
const CASES = {
  ps5: { ...DISC, shell: "#3B7DE0", tray: ["#174A9A", "#0C2B60"] },
  ps4: { ...DISC, shell: "#2458BE", tray: ["#143C85", "#0A2350"] },
  xbox: { ...DISC, shell: "#3C9A35", tray: ["#1E6A1E", "#0D3A10"] },
  gog: { ...DISC, w: 0.71, band: false, shell: "#2B2C32", tray: ["#2C2D33", "#141519"] },
  pc: { ...DISC, w: 0.71, band: false, shell: "#2B2C32", tray: ["#2C2D33", "#141519"] },
  switch: { w: 0.615, d: 0.062, art: true, media: "card", band: true, shell: "#DCE0E6", tray: ["#EEF0F3", "#C5CAD2"], card: "#2D2E33" },
  "switch 2": { w: 0.615, d: 0.062, art: true, media: "card", band: true, shell: "#D3303A", tray: ["#B9232D", "#6E1017"], card: "#C22630" },
  ds: { w: 1.12, d: 0.13, media: "cart", shell: "#1D1E22", tray: ["#303138", "#18191C"], card: "#4A4B53" },
  "3ds": { w: 1.12, d: 0.12, media: "cart", shell: "#E3E6EA", tray: ["#EEF0F2", "#C9CDD4"], card: "#D5D7DB" },
};
const caseOf = (name, color) => CASES[placesOf(name).find((id) => CASES[id])] || { ...DISC, shell: color, tray: ["#33343B", "#191A1E"] };

// Ferme la boîte ouverte. Renvoie vrai s'il y en avait une (geste retour, touche Échap)
let shutOpen = null;
export const shutCase = () => !!shutOpen && (shutOpen(), true);

const fill = { position: "absolute", inset: 0 };
const art = (url, at = "50% 30%") => ({ backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: at });

// Un disque : l'image dessus, l'anneau clair au milieu, et un reflet qui ne tourne pas avec lui
function Disc({ size, url, color, on, shell, dark }) {
  return (
    <>
      <span style={{ ...fill, borderRadius: "50%", ...(url ? art(url) : { background: color }), transform: on ? "rotate(0deg)" : "rotate(-250deg)", transition: `transform ${on ? 1500 : 300}ms cubic-bezier(0.12,0.7,0.2,1) ${on ? 240 : 0}ms` }} />
      <span style={{ ...fill, borderRadius: "50%", background: "conic-gradient(from 20deg, rgba(255,255,255,0) 0 8%, rgba(255,255,255,0.42) 13%, rgba(150,220,255,0.2) 17%, rgba(255,170,230,0.16) 21%, rgba(255,255,255,0) 27% 58%, rgba(255,255,255,0.34) 63%, rgba(255,240,150,0.16) 67%, rgba(150,255,200,0.14) 71%, rgba(255,255,255,0) 77%)", boxShadow: `inset 0 0 0 ${size * 0.012}px rgba(235,240,248,0.85)` }} />
      {/* Le milieu : plastique clair, puis les griffes de la boîte qui tiennent le disque */}
      <span style={{ position: "absolute", inset: "36%", borderRadius: "50%", background: `radial-gradient(circle at 35% 25%, rgba(255,255,255,0.75), rgba(255,255,255,0.28) 60%, rgba(255,255,255,0.45)), ${shell}`, boxShadow: "0 0 0 1.5px rgba(225,232,242,0.8), inset 0 0 0 1px rgba(0,0,0,0.18)" }} />
      <span style={{ position: "absolute", inset: "43%", borderRadius: "50%", background: `radial-gradient(circle closest-side, ${dark} 38%, transparent 40%), repeating-conic-gradient(${shell} 0 24deg, ${dark} 24deg 36deg)`, boxShadow: "0 0 0 1.5px rgba(0,0,0,0.35), inset 0 1px 3px rgba(0,0,0,0.5)" }} />
    </>
  );
}

// Une carte Switch ou une cartouche DS / 3DS, avec son étiquette
function Card({ w, h, url, color, look, name, notch }) {
  const u = w / 100;
  return (
    <span style={{ ...fill, borderRadius: `${7 * u}px ${7 * u}px ${5 * u}px ${5 * u}px`, background: color, boxShadow: `inset 0 ${u}px 0 rgba(255,255,255,0.35), inset 0 ${-2 * u}px ${2 * u}px rgba(0,0,0,0.3)` }}>
      {notch && <span style={{ position: "absolute", right: -5 * u, top: 7 * u, width: 6 * u, height: 14 * u, borderRadius: `0 ${3 * u}px ${3 * u}px 0`, background: color }} />}
      <span style={{ position: "absolute", left: "26%", right: "26%", top: 5 * u, height: 7 * u, background: `repeating-linear-gradient(rgba(0,0,0,0.3) 0 ${u}px, transparent ${u}px ${3 * u}px)` }} />
      <span style={{ position: "absolute", left: 6 * u, right: 6 * u, top: 16 * u, bottom: 8 * u, borderRadius: 4 * u, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 0 0 1px rgba(0,0,0,0.28)" }}>
        <span style={{ height: 13 * u, flexShrink: 0, background: look.bg, color: look.fg, fontSize: 9 * u, lineHeight: `${13 * u}px`, fontWeight: 700, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden" }}>{name}</span>
        <span style={{ flex: 1, ...(url ? art(url, "50% 25%") : { background: look.bg }) }} />
      </span>
      <span style={{ ...fill, borderRadius: "inherit", background: "linear-gradient(155deg, rgba(255,255,255,0.32), transparent 38%, rgba(0,0,0,0.2))" }} />
    </span>
  );
}

// Un jeu dématérialisé sur console : un bon dans une boîte sans disque
function Voucher({ w, look, name }) {
  const u = w / 100;
  return (
    <span style={{ ...fill, borderRadius: 7 * u, background: "linear-gradient(150deg, #FFFFFF, #DDE3EC)", color: "#1B1C20", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2 * u, paddingTop: 10 * u, overflow: "hidden" }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10 * u, background: look.bg }} />
      <CloudDownload size={Math.round(24 * u)} />
      <span style={{ fontSize: 10 * u, fontWeight: 700 }}>Démat</span>
      <span style={{ fontSize: 7.5 * u, fontWeight: 500, opacity: 0.7 }}>{name}</span>
    </span>
  );
}

// spine : la tranche telle qu'elle est sur l'étagère, dessinée en shelf[0] × shelf[1]. done : le jeu vient d'être fini, la boîte s'efface
export function CaseStage({ g, url, tint, look, T, desktop, font, spine, shelf, done, actions, onMenu, onGone }) {
  const kind = caseOf(g.console, look.bg);
  const disc = kind.media === "disc" && g.format === "Démat" && !/gog|pc/i.test(g.console || "") ? "voucher" : kind.media;
  const [size, setSize] = useState([window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const f = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  const [vw, vh] = size;
  const wide = vw >= 700;
  const angle = wide ? 146 : 114; // ouverture du couvercle
  const H = Math.round(Math.min((vh - 210) * 0.86, desktop ? 460 : 430, (vw - 32) / (wide ? 1.95 : 1.3) / kind.w));
  const W = Math.round(H * kind.w);
  const D = Math.round(H * kind.d);
  const back = wide ? 1 : Math.min(1, (vw - 26) / (W * 1.76)); // téléphone : ouverte, elle recule pour tenir en entier
  const cy = Math.round((vh - 150) / 2 + (desktop ? 0 : 8));
  const cx = vw / 2;

  // Où est sa place sur l'étagère, en ce moment ?
  const slot = () => {
    const el = document.querySelector(`[data-spine="${CSS.escape(g.id)}"] .spine-box`);
    const r = el && el.getBoundingClientRect();
    if (!r || !r.width || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return null;
    const s = r.height / H;
    return { x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy, s, k: r.width / (D * s) };
  };

  const [home, setHome] = useState(() => slot() || { x: 0, y: vh / 2, s: 0.5, k: 1 });
  // 0 : sur l'étagère, 1 : sortie, 2 : ouverte
  const [phase, setPhase] = useState(0);
  const [gone, setGone] = useState(false); // le fond s'efface
  const turn = useRef(null);
  const glare = useRef(null);
  const float = useRef(null);
  const pose = useRef({ half: 0, phase: 0, quiet: 0 }); // half : demi-tours faits à la main
  const timers = useRef([]);
  const later = (f, ms) => timers.current.push(setTimeout(f, ms));
  const quiet = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Oriente la boîte, avec un décalage donné par la souris ou le doigt
  const place = (ms, ease = OUT, rx = 0, ry = 0, delay = 0) => {
    const el = turn.current;
    if (!el) return;
    const p = pose.current;
    const [bx, by] = p.phase === 0 ? [0, 90] : p.phase === 2 ? [13, wide ? -9 : -13] : [5, 27];
    const y = by + p.half * 180 + ry;
    el.style.transition = ms ? `transform ${ms}ms ${ease} ${delay}ms` : "none";
    el.style.transform = `translateZ(${p.phase === 0 ? -W / 2 : 0}px) scaleX(${p.phase === 0 ? p.k : 1}) rotateX(${bx + rx}deg) rotateY(${y}deg)`;
    // Posé plus haut que le fond, le disque glisse un peu quand la boîte s'incline
    if (float.current) {
      const up = p.phase === 2 ? D * 0.8 : 0;
      const tan = (a) => Math.tan((Math.max(-50, Math.min(50, a)) * Math.PI) / 180);
      float.current.style.transition = p.phase === 2 && p.lifting ? `transform 620ms ${TURN} 300ms` : ms ? el.style.transition : "none";
      float.current.style.transform = `translate(${up * tan(by + ry)}px, ${-up * tan(bx + rx)}px)`;
    }
    if (glare.current) {
      glare.current.style.transition = el.style.transition;
      glare.current.style.transform = `translateX(${p.phase === 0 ? -130 : (by + ry - 27) * 2.6 + rx * 1.5}%)`;
    }
  };

  useLayoutEffect(() => {
    pose.current.k = home.k;
    place(0);
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => {
        go(1);
        later(() => pose.current.phase === 1 && !pose.current.touched && go(2), quiet ? 0 : 720);
      });
    });
    return () => {
      cancelAnimationFrame(id);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  function go(next) {
    const p = pose.current;
    if (p.leaving) return;
    const was = p.phase;
    p.phase = next;
    p.quiet = Date.now() + 900; // pendant un grand mouvement, la souris ne dérange pas
    p.lifting = next === 2;
    place(was === 0 ? 860 : 700, TURN, 0, 0, was === 0 ? 60 : 0);
    p.lifting = false;
    setPhase(next);
  }
  function close() {
    const p = pose.current;
    if (p.leaving) return;
    const to = slot();
    const wait = p.phase === 2 ? 210 : 0;
    p.leaving = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    p.phase = 1;
    if (wait) place(320, OUT), setPhase(1);
    later(() => {
      p.phase = 0;
      p.half = 2 * Math.round(p.half / 2);
      p.k = to ? to.k : 1;
      setHome(to || { x: 0, y: vh / 2 + H, s: 0.6, k: 1 });
      place(440, "cubic-bezier(0.35,0,0.2,1)");
      setPhase(0);
      setGone(true);
    }, wait);
    later(onGone, quiet ? 0 : wait + 450);
  }
  const closer = useRef(null);
  closer.current = close;
  useEffect(() => {
    const f = () => closer.current();
    shutOpen = f;
    return () => {
      if (shutOpen === f) shutOpen = null;
    };
  }, []);
  // Fini : une autre animation prend le relais et range la boîte dans le Journal
  useEffect(() => {
    if (!done) return;
    pose.current.leaving = true;
    setGone(true);
    const t = setTimeout(onGone, 200);
    return () => clearTimeout(t);
  }, [done]);

  // Glisser tourne la boîte, un appui l'ouvre ou la referme
  const hold = useRef(null);
  const down = (e) => {
    if (e.button) return;
    hold.current = { x: e.clientX, y: e.clientY, far: false };
    pose.current.touched = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {}
  };
  const drag = (e) => {
    const h = hold.current;
    if (!h) return;
    const [dx, dy] = [e.clientX - h.x, e.clientY - h.y];
    if (!h.far && Math.hypot(dx, dy) < 7) return;
    h.far = true;
    h.ry = dx * 0.55;
    place(0, "", Math.max(-40, Math.min(40, -dy * 0.3)), h.ry);
  };
  const up = (e) => {
    const h = hold.current;
    hold.current = null;
    if (!h || pose.current.leaving) return;
    const p = pose.current;
    if (h.far) {
      if (p.phase === 1) p.half += Math.round((h.ry || 0) / 150); // assez loin : elle montre son dos
      p.quiet = Date.now() + 700;
      return place(700, TURN);
    }
    if (e.type === "pointercancel") return;
    if (p.half % 2) {
      p.half -= Math.sign(p.half);
      return place(700, TURN);
    }
    go(p.phase === 2 ? 1 : 2);
  };
  const hover = (e) => {
    if (!desktop || hold.current || pose.current.leaving || Date.now() < pose.current.quiet || e.pointerType === "touch") return;
    place(260, "ease-out", -((e.clientY - cy) / vh) * 14, ((e.clientX - cx) / vw) * 22);
  };

  const open = phase === 2;
  const away = phase === 0;
  const spread = W * (wide ? 0.42 : 0.35 * back); // ouverte, elle prend plus de place à gauche
  const wall = (dark) => ({ position: "absolute", background: `linear-gradient(${dark ? "180deg" : "90deg"}, ${kind.shell}, ${kind.tray[1]})` });
  const [mw, mh] = disc === "disc" ? [W * 0.86, W * 0.86] : disc === "voucher" ? [W * 0.7, W * 0.46] : disc === "card" ? [W * 0.36, W * 0.5] : [W * 0.34, W * 0.36];
  const [mx, my] = disc === "disc" || disc === "voucher" ? [(W - mw) / 2, (H - mh) / 2] : disc === "card" ? [W * 0.52, H * 0.12] : [W * 0.55, H * 0.13];
  const rise = `${open ? 620 : 240}ms ${open ? TURN : OUT} ${open ? 300 : 0}ms`;
  const ink = tint ? tint.fg : "#fff";
  const rim = Math.max(3, Math.round(H * 0.011)); // le plastique qui dépasse autour de la jaquette
  const paper = tint ? tint.bg : "#2A2B30";

  return createPortal(
    <div data-overlay data-case className={`rota-root ${desktop ? "desk" : ""}`} role="dialog" aria-modal="true" aria-label={g.name} onPointerMove={hover} onContextMenu={(e) => e.preventDefault()} style={{ position: "fixed", inset: 0, zIndex: 75, fontFamily: font, color: "#fff", overflow: "hidden", touchAction: "none", opacity: done && gone ? 0 : 1, transition: "opacity 180ms ease" }}>
      <div onClick={close} style={{ ...fill, background: "rgba(7,7,10,0.92)", opacity: away ? 0 : 1, transition: `opacity ${away ? 400 : 420}ms ease` }}>
        {/* La couleur du jeu éclaire le fond */}
        <div style={{ ...fill, background: `radial-gradient(circle at 50% ${cy}px, ${paper}, transparent ${Math.round(H * 1.25)}px)`, opacity: 0.38 }} />
      </div>
      <div style={{ position: "absolute", left: cx - W / 2, top: cy - H / 2, width: W, height: H, pointerEvents: "none" }}>
        {/* Son ombre au sol */}
        <span style={{ position: "absolute", left: -W * 0.2, width: W * 1.4, top: H + 6, height: H * 0.13, background: "radial-gradient(closest-side, rgba(0,0,0,0.75), transparent)", opacity: away ? 0 : 1, transform: open ? `translateX(${spread * 0.4}px) scaleX(1.25)` : "none", transition: `opacity 360ms ease, transform 700ms ${OUT}` }} />
        <div style={{ ...fill, perspective: DEEP, willChange: "transform", transform: away ? `translate3d(${home.x}px, ${home.y}px, 0) scale(${home.s})` : `translate3d(${open ? spread : 0}px, 0, 0) scale(${open ? back : 1})`, transition: `transform ${away ? 440 : open ? 700 : 760}ms ${away ? "cubic-bezier(0.35,0,0.2,1)" : "cubic-bezier(0.22,0.9,0.25,1)"}` }}>
          <div ref={turn} data-case-box={["shelf", "out", "open"][phase]} style={{ ...fill, transformStyle: "preserve-3d", willChange: "transform" }}>
            {/* Le dos */}
            <div style={{ ...fill, transform: `translateZ(${-D / 2}px) rotateY(180deg)`, backfaceVisibility: "hidden", borderRadius: "8px 3px 3px 8px", overflow: "hidden", background: kind.shell }}>
              <div style={{ position: "absolute", inset: 3, borderRadius: 4, overflow: "hidden", background: `linear-gradient(${paper}, #0C0D10)`, color: ink }}>
                {url && <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "48%", ...art(url, "50% 45%"), WebkitMaskImage: "linear-gradient(#000 55%, transparent)", maskImage: "linear-gradient(#000 55%, transparent)" }} />}
                <div style={{ position: "absolute", left: "8%", right: "8%", top: "52%", color: "#fff" }}>
                  <div style={{ fontSize: Math.max(13, W * 0.062), lineHeight: 1.2, fontWeight: 700, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{g.name}</div>
                  <div style={{ marginTop: 6, fontSize: Math.max(11, W * 0.042), opacity: 0.75 }}>{[g.console, g.want ? "À acheter" : g.format].filter(Boolean).join(" · ")}</div>
                </div>
                <div style={{ position: "absolute", right: "8%", bottom: "6%", width: "30%", height: "11%", borderRadius: 3, background: "repeating-linear-gradient(90deg, #111 0 2px, #fff 2px 3px, #111 3px 4px, #fff 4px 7px) center / 84% 70% no-repeat #fff" }} />
              </div>
            </div>
            {/* Les quatre côtés */}
            <div style={{ ...wall(), left: W - D / 2, top: 0, width: D, height: H, transform: "rotateY(90deg)" }} />
            <div style={{ ...wall(), left: 0, top: -D / 2, width: W, height: D, transform: "rotateX(90deg)" }} />
            <div style={{ ...wall(), left: 0, top: H - D / 2, width: W, height: D, transform: "rotateX(-90deg)" }} />
            <div style={{ position: "absolute", left: -D / 2, top: 0, width: D, height: H, transform: "rotateY(-90deg)", backfaceVisibility: "hidden", overflow: "hidden", background: kind.shell }}>
              <div style={{ position: "relative", width: shelf[0], height: shelf[1], transform: `scale(${D / shelf[0]}, ${H / shelf[1]})`, transformOrigin: "0 0", background: tint ? tint.bg : T.surfaceContainerHighest, color: tint ? tint.fg : T.onSurface }}>{spine(away)}</div>
            </div>
            <div data-inner style={{ position: "absolute", left: 1.5 - D / 2, top: 0, width: D, height: H, transform: "rotateY(90deg)", backfaceVisibility: "hidden", background: `linear-gradient(90deg, ${kind.tray[1]}, ${kind.tray[0]})` }} />
            {/* L'intérieur, et l'empreinte de ce qu'on y range */}
            <div style={{ ...fill, transform: `translateZ(${1 - D / 2}px)`, borderRadius: "0 6px 6px 0", background: `linear-gradient(105deg, ${kind.tray[1]}, ${kind.tray[0]} 45%, ${kind.tray[1]})`, boxShadow: "inset 0 0 26px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.12)" }}>
              <span style={{ position: "absolute", left: mx - W * 0.025, top: my - W * 0.025, width: mw + W * 0.05, height: mh + W * 0.05, borderRadius: disc === "disc" ? "50%" : 10, background: "rgba(0,0,0,0.2)", boxShadow: "inset 0 3px 8px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.16)" }} />
              {(disc === "card" || disc === "cart") && <span style={{ position: "absolute", left: "9%", right: "9%", bottom: "8%", height: disc === "card" ? "34%" : "25%", borderRadius: 8, background: "rgba(0,0,0,0.07)", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.28), 0 1px 0 rgba(255,255,255,0.2)" }} />}
              {disc === "disc" && <span style={{ position: "absolute", left: W / 2 - W * 0.055, top: H / 2 - W * 0.055, width: W * 0.11, height: W * 0.11, borderRadius: "50%", background: `radial-gradient(circle at 38% 34%, #ffffffaa, ${kind.shell} 45%, ${kind.tray[1]})` }} />}
              <span style={{ position: "absolute", left: mx, top: my, width: mw, height: mh, borderRadius: disc === "disc" ? "50%" : 12, background: disc === "disc" ? "radial-gradient(closest-side, rgba(0,0,0,0.6) 80%, transparent)" : "radial-gradient(rgba(0,0,0,0.65) 40%, transparent 72%)", transform: open ? "translate(5%, 7%) scale(1.03)" : "none", transition: `transform ${rise}` }} />
              {/* Le disque, la carte ou la cartouche. Rien ne doit dépasser du fond, même en tournant : sinon il passerait devant la tranche */}
              <div style={{ ...fill, overflow: "hidden" }}>
              <div ref={float} style={fill}>
                <div data-media={disc} style={{ position: "absolute", left: mx, top: my, width: mw, height: mh, transform: open ? `scale(1.03) rotate(${disc === "voucher" ? -4 : 0}deg)` : "scale(1) rotate(0deg)", transition: `transform ${rise}` }}>
                  {disc === "disc" ? <Disc size={mw} url={url} color={paper} on={open} shell={kind.shell} dark={kind.tray[1]} /> : disc === "voucher" ? <Voucher w={mw} look={look} name={g.console} /> : <Card w={mw} h={mh} url={url} color={kind.card} look={look} name={g.console} notch={/^3/.test(g.console || "")} />}
                </div>
              </div>
              </div>
            </div>
            {/* Le couvercle : la jaquette dehors, le plastique dedans */}
            <div data-lid={open ? "open" : "shut"} style={{ ...fill, transformStyle: "preserve-3d", transformOrigin: "0 50%", transform: `translateZ(${D / 2}px) rotateY(${open ? -angle : 0}deg)`, transition: `transform ${open ? 860 : 300}ms ${open ? "cubic-bezier(0.3,1.18,0.45,1)" : OUT}` }}>
              <div style={{ ...fill, backfaceVisibility: "hidden", borderRadius: "2px 8px 8px 2px", overflow: "hidden", background: kind.shell }}>
                <div style={{ position: "absolute", inset: kind.media === "cart" ? 0 : `${rim}px ${rim}px ${rim}px 1px`, borderRadius: "1px 7px 7px 1px", overflow: "hidden", display: "flex", flexDirection: "column", background: paper }}>
                  {kind.band && <div style={{ height: "7%", flexShrink: 0, display: "flex", alignItems: "center", padding: "0 5%", background: look.bg, color: look.fg, fontSize: H * 0.034, fontWeight: 700 }}>{g.console}</div>}
                  {url ? <div style={{ flex: 1, ...art(url, "50% 35%") }} /> : <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10%", color: ink, fontSize: W * 0.09, lineHeight: 1.2, fontWeight: 700 }}>{g.name}</div>}
                </div>
                <div style={{ ...fill, background: "linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.16) 1.5%, transparent 5%, transparent 96%, rgba(255,255,255,0.14))" }} />
                <div ref={glare} style={{ ...fill, background: "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.26) 47%, rgba(255,255,255,0.07) 56%, transparent 70%)" }} />
              </div>
              <div style={{ ...fill, transform: "rotateY(180deg)", backfaceVisibility: "hidden", borderRadius: "8px 2px 2px 8px", overflow: "hidden", background: `linear-gradient(255deg, ${kind.tray[1]}, ${kind.tray[0]} 50%, ${kind.tray[1]})` }}>
                {/* Switch : l'image imprimée au dos de la jaquette. Les autres : le papier, qu'on devine à travers le plastique teinté */}
                {kind.art && url ? (
                  <div style={{ position: "absolute", inset: "3% 3% 3% 4%", borderRadius: 4, ...art(url, "50% 35%"), opacity: 0.62 }} />
                ) : (
                  <div style={{ position: "absolute", inset: "2.5% 3% 2.5% 4%", borderRadius: 5, background: "linear-gradient(120deg, rgba(255,255,255,0.2), rgba(255,255,255,0.1) 45%, rgba(255,255,255,0.16))", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1), inset 0 0 40px rgba(0,0,0,0.12)" }} />
                )}
                <div style={{ ...fill, background: "linear-gradient(75deg, rgba(255,255,255,0.2), transparent 32%, rgba(0,0,0,0.4))", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.14)", borderRadius: "inherit" }} />
                {["22%", "66%"].map((top) => (
                  <span key={top} style={{ position: "absolute", left: "2%", top, width: "9%", height: "10%", borderRadius: "0 40% 40% 0", background: kind.shell, boxShadow: "0 2px 5px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.4)" }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Ce que le doigt attrape : une zone à plat, plus simple qu'une forme en 3D */}
      <button aria-label={open ? "Fermer la boîte" : "Ouvrir la boîte"} title={desktop ? "Clique pour ouvrir ou fermer, glisse pour tourner" : undefined} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go(open ? 1 : 2))} onContextMenu={(e) => (desktop ? onMenu(e) : e.preventDefault())} style={{ position: "absolute", left: cx - (open ? W * 0.95 : W * 0.6), top: cy - H / 2 - 8, width: open ? W * 1.9 : W * 1.2, height: H + 16, touchAction: "none", cursor: "grab", outline: "none" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: Math.min(cy + H / 2 + (desktop ? 46 : 40), vh - 128), padding: "0 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center", pointerEvents: away ? "none" : "auto", opacity: away ? 0 : 1, transform: away ? "translateY(14px)" : "none", transition: `opacity ${away ? 160 : 320}ms ease ${away ? 0 : 260}ms, transform 420ms ${OUT} ${away ? 0 : 260}ms` }}>
        <div style={{ maxWidth: 520, fontSize: desktop ? 18 : 20, lineHeight: "26px", fontWeight: 600, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{g.name}</div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>{actions}</div>
      </div>
    </div>,
    document.body
  );
}
