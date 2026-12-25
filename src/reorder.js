// Glisser pour changer l'ordre : à la souris dès qu'on tire, au doigt après un appui long (ou tout de suite sur une poignée).
// axis : "y" (liste), "x" (rangée) ou "grid" (grille). Les éléments portent data-order="clé" dans le conteneur `ref`. Rien ne change dans les données avant le lâcher.
import { useEffect, useRef } from "react";

const EASE = "cubic-bezier(0.2, 0, 0, 1)";
const LONG_PRESS = 350;
const EDGE = 56; // près du bord, la liste défile toute seule

function scroller(el, axis) {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p)[axis === "y" ? "overflowY" : "overflowX"];
    if ((o === "auto" || o === "scroll") && (axis === "y" ? p.scrollHeight > p.clientHeight : p.scrollWidth > p.clientWidth)) return p;
  }
  return null;
}

export function useReorder({ axis = "y", lift, onDrop, buzz }) {
  const ref = useRef(null);
  const now = useRef(null);
  now.current = { lift, onDrop, buzz };
  const stop = useRef(null);
  const held = useRef(false); // vrai pendant un glisser
  const block = useRef((e) => held.current && e.cancelable && e.preventDefault());
  const guarded = useRef(null);
  // Posé avant le geste : ajouté plus tard, Android aurait déjà commencé à faire défiler.
  // Revu à chaque affichage : le conteneur peut arriver ou changer après coup (une liste qu'on ouvre)
  useEffect(() => {
    const el = ref.current;
    if (el === guarded.current) return;
    if (guarded.current) guarded.current.removeEventListener("touchmove", block.current);
    if (el) el.addEventListener("touchmove", block.current, { passive: false });
    guarded.current = el;
  });
  useEffect(
    () => () => {
      if (guarded.current) guarded.current.removeEventListener("touchmove", block.current);
      if (stop.current) stop.current();
    },
    []
  );

  function begin(pid, key, from) {
    const box = ref.current;
    const els = box ? [...box.querySelectorAll("[data-order]")] : [];
    const at = els.findIndex((el) => el.dataset.order === key);
    if (at < 0 || els.length < 2) return false;
    const grid = axis === "grid";
    const y = axis !== "x";
    const view = grid ? document.scrollingElement : scroller(box, axis);
    const scrolled = () => (view ? (y ? view.scrollTop : view.scrollLeft) : 0);
    const start = scrolled();
    const boxes = els.map((el) => el.getBoundingClientRect());
    const rects = boxes.map((r) => (y ? [r.top, r.height] : [r.left, r.width]));
    const gap = Math.max(0, rects[1][0] - rects[0][0] - rects[0][1]);
    const [top, size] = rects[at];
    const last = rects[rects.length - 1];
    const min = grid ? -Infinity : rects[0][0] - top;
    const max = grid ? Infinity : last[0] + last[1] - size - top;
    const shift = (dx, dy) => (dx || dy ? `translate3d(${dx}px, ${dy}px, 0)` : "");
    const move = (v) => (y ? shift(0, v) : shift(v, 0));
    const toSlot = (i, k) => shift(boxes[k].left - boxes[i].left, boxes[k].top - boxes[i].top); // de sa place à celle d'un autre
    const me = els[at];
    const keep = els.map((el) => [el.style.transform, el.style.transition]);
    const looks = { position: "relative", zIndex: 5, boxShadow: "0 6px 20px rgba(0,0,0,0.5)", ...(now.current.lift ? now.current.lift(key) : {}) };
    const before = Object.keys(looks).map((k) => [k, me.style[k]]);
    Object.assign(me.style, looks, { transition: "none" });
    els.forEach((el, i) => i !== at && (el.style.transition = `transform 200ms ${EASE}`));
    let point = y ? from[1] : from[0];
    let across = from[0]; // grille : position en largeur
    const origin = point;
    let to = at;
    let frame = 0;
    let done = false;

    const travel = () => Math.min(max, Math.max(min, point - origin + scrolled() - start));
    const place = () => {
      const d = travel();
      let next = at;
      if (grid) {
        // La place dont le centre est le plus proche
        const dx = across - from[0];
        me.style.transform = shift(dx, d);
        const far = (r) => Math.hypot(r.left - boxes[at].left - dx, r.top - boxes[at].top - d);
        next = boxes.reduce((best, r, i) => (far(r) < far(boxes[best]) ? i : best), at);
      } else {
        me.style.transform = move(d);
        // On passe un voisin quand le bord qui avance dépasse son milieu
        rects.forEach(([p, s], i) => {
          if (i > at && top + d + size > p + s / 2) next = Math.max(next, i);
          if (i < at && top + d < p + s / 2) next = Math.min(next, i);
        });
      }
      if (next === to) return;
      to = next;
      now.current.buzz && now.current.buzz("light");
      els.forEach((el, i) => {
        if (i === at) return;
        const step = i > at && i <= to ? -1 : i < at && i >= to ? 1 : 0;
        el.style.transform = grid ? toSlot(i, i + step) : move(step * (size + gap));
      });
    };
    const tick = () => {
      if (view) {
        const r = grid ? { top: 60, bottom: window.innerHeight } : view.getBoundingClientRect();
        const [a, b] = y ? [r.top, r.bottom] : [r.left, r.right];
        const v = point < a + EDGE ? -(a + EDGE - point) : point > b - EDGE ? point - (b - EDGE) : 0;
        const d = point - origin + scrolled() - start;
        if (v && (v < 0 ? d > min : d < max)) {
          view[y ? "scrollTop" : "scrollLeft"] += Math.max(-10, Math.min(10, v / 5));
          place();
        }
      }
      frame = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      if (e.pointerId !== pid) return;
      point = y ? e.clientY : e.clientX;
      across = e.clientX;
      place();
    };
    const block = (e) => e.cancelable && e.preventDefault();
    const clean = () => {
      if (done) return;
      done = true;
      els.forEach((el, i) => ([el.style.transform, el.style.transition] = keep[i]));
      before.forEach(([k, v]) => (me.style[k] = v));
    };
    const release = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      held.current = false;
      window.removeEventListener("contextmenu", block, true);
      window.removeEventListener("keydown", onKey, true);
      document.body.classList.remove("dragging");
      stop.current = null;
    };
    const finish = (ok) => {
      release();
      // Le clic qui suit le lâcher ne doit rien ouvrir
      const eat = (e) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener("click", eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", eat, true), 60);
      if (!ok && to !== at) {
        to = at;
        els.forEach((el, i) => i !== at && (el.style.transform = ""));
      }
      const end = to === at ? 0 : to > at ? rects[to][0] + rects[to][1] - size - top : rects[to][0] - top;
      me.style.transition = `transform 160ms ${EASE}`;
      me.style.transform = (grid ? toSlot(at, to) : move(end)) || "translate3d(0, 0, 0)";
      setTimeout(() => {
        clean();
        if (to !== at) now.current.onDrop(key, to, els.map((el) => el.dataset.order));
      }, 160);
    };
    const onUp = (e) => e.pointerId === pid && finish(true);
    const onCancel = (e) => e.pointerId === pid && finish(false);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      e.preventDefault();
      finish(false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    held.current = true;
    window.addEventListener("contextmenu", block, true);
    window.addEventListener("keydown", onKey, true);
    document.body.classList.add("dragging");
    stop.current = () => {
      release();
      clean();
    };
    now.current.buzz && now.current.buzz("light");
    frame = requestAnimationFrame(tick);
    return true;
  }

  // handle : poignée, le glisser part tout de suite même au doigt
  function onDown(e, key, handle) {
    if (e.button !== 0 || stop.current) return;
    const pid = e.pointerId;
    const x0 = e.clientX;
    const y0 = e.clientY;
    const mouse = e.pointerType === "mouse";
    let timer = 0;
    const off = () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("contextmenu", block, true);
      stop.current = null;
    };
    const go = () => {
      off();
      begin(pid, key, [x0, y0]);
    };
    const block = (ev) => ev.cancelable && ev.preventDefault();
    const mv = (ev) => {
      if (ev.pointerId !== pid) return;
      const far = axis === "y" ? Math.abs(ev.clientY - y0) : axis === "x" ? Math.abs(ev.clientX - x0) : Math.hypot(ev.clientX - x0, ev.clientY - y0);
      if (mouse || handle) far > 4 && go();
      else if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) off(); // c'était un défilement
    };
    const up = (ev) => ev.pointerId === pid && off();
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    if (!mouse) window.addEventListener("contextmenu", block, true);
    if (!mouse && !handle) timer = setTimeout(go, LONG_PRESS);
    stop.current = off;
  }

  return { ref, onDown };
}
