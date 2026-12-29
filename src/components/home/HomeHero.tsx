import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import photo from "@/assets/hero-padel-night.webp";
import { PhotoShot, type Shot } from "./PhotoShot";
import { prefersMotion } from "./motion";

const LIGHTS = [{ x: 1490, y: 158, r: 230 }, { x: 989, y: 257, r: 130 }];

// La balle monte et retombe devant la raquette, puis la frappe l'envoie vers le spectateur.
const WIDE: Shot = {
  loop: 4,
  keys: [
    { t: 0.3, x: 800, y: 760, r: 22, arc: 330 },
    { t: 1.35, x: 852, y: 448, r: 24, arc: -10, hit: "racket" },
    { t: 2.3, x: 560, y: -190, r: 120 },
  ],
};
// Téléphone : seule la partie droite de la photo est visible. Tablette : photo calée à droite (joueuse entière), elle couvre toute la largeur.
const NARROW: Shot = {
  loop: 4,
  keys: [
    { t: 0.3, x: 822, y: 760, r: 24, arc: 330 },
    { t: 1.35, x: 852, y: 448, r: 26, arc: -10, hit: "racket" },
    { t: 2.2, x: 960, y: -190, r: 120 },
  ],
};

export function HomeHero() {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(prefersMotion);
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  const title = t("home.hero.title", { returnObjects: true }) as string[];

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  return (
    <section className="dark relative bg-night text-ink overflow-hidden flex flex-col lg:block lg:h-[100svh] lg:min-h-[640px] lg:max-h-[980px]">
      <div className="order-2 relative mt-2 h-[118vw] max-h-[620px] lg:mt-0 lg:absolute lg:inset-0 lg:h-auto lg:max-h-none overflow-hidden [container-type:size]">
        <div className="absolute top-0 h-[max(100cqh,46.5cqw)] w-[max(100cqw,215cqh)] left-[calc(-0.505*max(100cqw,215cqh))] sm:left-auto sm:right-0">
          <PhotoShot src={photo} alt={t("home.hero.photo")} width={1557} height={724} shot={wide ? WIDE : NARROW} lights={LIGHTS} playing={playing} eager />
        </div>
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-night to-transparent" />
      </div>

      <div className="order-1 relative mx-auto w-full max-w-[1440px] px-5 sm:px-10 pt-28 lg:pt-20 lg:h-full lg:flex lg:flex-col lg:justify-center pointer-events-none [&_a]:pointer-events-auto">
        <h1 className="home-title font-sport font-semibold text-[clamp(3.1rem,8.2vw,8rem)] leading-[0.95] tracking-[-0.055em]">
          <span>{title[0]}</span>
          <span className="text-cyan-ink">{title[1]}</span>
        </h1>
        <p className="mt-7 max-w-[34rem] text-lg md:text-xl leading-relaxed text-ink/90">{t("home.hero.subtitle")}</p>
        <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
          <Link to="/auth" className="home-btn bg-cyan-spovio text-deep hover:bg-ink hover:text-deep">{t("home.hero.signup")}</Link>
          <a href="#how-it-works" className="home-link py-3 text-lg font-semibold text-center">{t("home.hero.how")}</a>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        className="home-link absolute z-10 bottom-2 right-5 sm:right-10 lg:bottom-6 min-h-[44px] text-sm [text-shadow:0_1px_6px_#000]"
      >
        {playing ? t("home.hero.pause") : t("home.hero.play")}
      </button>
    </section>
  );
}
