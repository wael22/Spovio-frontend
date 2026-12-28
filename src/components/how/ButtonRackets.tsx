import { useEffect, useRef } from "react";
import { MiniRacket, PadelBall } from "./PadelGear";

/**
 * Deux raquettes croisées et une balle, pour les boutons.
 * Survol : les raquettes s'écartent et échangent la balle.
 * Clic : une vague part du point cliqué, la raquette envoie la balle,
 * puis un balayage de lumière traverse le bouton.
 * rally : échange en continu (pendant l'envoi du formulaire).
 * Purement visuel : ne touche pas au clic du bouton.
 */
export function ButtonRackets({ rally = false }: { rally?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const icon = ref.current;
    const btn = icon?.closest("button");
    if (!icon || !btn) return;
    let timer = 0, swipeTimer = 0;
    const down = (e: PointerEvent) => {
      // vague depuis le point cliqué
      const r = btn.getBoundingClientRect();
      const wave = document.createElement("span");
      wave.className = "how-wave";
      wave.style.left = `${e.clientX - r.left}px`;
      wave.style.top = `${e.clientY - r.top}px`;
      btn.appendChild(wave);
      wave.addEventListener("animationend", () => wave.remove(), { once: true });
      // la raquette envoie la balle
      icon.classList.remove("shoot");
      void icon.offsetWidth;
      icon.classList.add("shoot");
      // à la fin : un balayage de lumière traverse le bouton dans le sens de la balle
      window.clearTimeout(swipeTimer);
      swipeTimer = window.setTimeout(() => {
        const swipe = document.createElement("span");
        swipe.className = "how-swipe";
        btn.appendChild(swipe);
        swipe.addEventListener("animationend", () => swipe.remove(), { once: true });
      }, 380);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => icon.classList.remove("shoot"), 900);
    };
    btn.addEventListener("pointerdown", down);
    return () => { btn.removeEventListener("pointerdown", down); window.clearTimeout(timer); window.clearTimeout(swipeTimer); };
  }, []);

  return (
    <span ref={ref} className={`how-rk${rally ? " rally" : ""}`} aria-hidden="true">
      <span className="rk rk-l"><MiniRacket /></span>
      <span className="rk rk-r"><MiniRacket rim="#FFFFFF" /></span>
      <span className="rk-ball"><PadelBall className="w-full h-full" /></span>
    </span>
  );
}
