// Change la mise en page d'un seul coup, puis fait glisser chaque élément visible de son ancienne place à la nouvelle.
// Le navigateur ne recalcule la page qu'une fois : l'animation reste fluide même avec beaucoup de jeux.
// data-flip="scale" : suit aussi la largeur ; data-flip="move" : se déplace seulement.
const NAME = "rota-flip";

export function flip(root, change, { ms, ease }) {
  const still = !root || !root.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) return change();
  const pick = () => [...root.querySelectorAll("[data-flip]")];
  const seen = (r) => r.bottom > -80 && r.top < window.innerHeight + 80 && r.right > -80 && r.left < window.innerWidth + 80;
  const before = new Map(pick().map((el) => [el, el.getBoundingClientRect()]));
  change();
  const els = pick().filter((el) => before.has(el));
  els.forEach((el) => el.getAnimations().forEach((a) => a.id === NAME && a.cancel()));
  // Garde sous les yeux le premier jeu visible, même si le nombre de colonnes change
  const anchor = window.scrollY > 0 && els.find((el) => el.dataset.flip === "scale" && before.get(el).top >= 60);
  if (anchor) window.scrollBy({ top: anchor.getBoundingClientRect().top - before.get(anchor).top, behavior: "instant" });
  const after = els.map((el) => el.getBoundingClientRect());
  const html = document.documentElement;
  const runs = [];
  els.forEach((el, i) => {
    const a = before.get(el);
    const b = after[i];
    if (!b.width || !(seen(a) || seen(b))) return;
    const x = a.left - b.left;
    const y = a.top - b.top;
    const s = el.dataset.flip === "scale" ? a.width / b.width : 1;
    if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5 && Math.abs(s - 1) < 0.002) return;
    runs.push(
      el.animate(
        [
          { transformOrigin: "0 0", transform: `translate3d(${x}px, ${y}px, 0) scale(${s})` },
          { transformOrigin: "0 0", transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        { id: NAME, duration: ms, easing: ease }
      )
    );
  });
  // Les éléments partent de l'ancien bord : on les laisse dépasser le temps du trajet
  const turn = (root.flipTurn = (root.flipTurn || 0) + 1);
  root.classList.add("flipping");
  html.classList.add("flipping-page");
  Promise.allSettled(runs.map((r) => r.finished)).then(() => {
    if (root.flipTurn !== turn) return;
    root.classList.remove("flipping");
    html.classList.remove("flipping-page");
  });
}
