import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "framer-motion";
import photo from "@/assets/padel-replay.webp";

type Product = { name: string; sport: string; on: boolean };

/** Grille de points (comme le grillage d'un terrain), qui s'estompe vers l'extérieur. */
function Dots({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute text-cyan-ink/60 ${className}`}
      style={{
        backgroundImage: "radial-gradient(currentColor 1.6px, transparent 1.8px)",
        backgroundSize: "16px 16px",
        WebkitMaskImage: "radial-gradient(closest-side, #000 45%, transparent)",
        maskImage: "radial-gradient(closest-side, #000 45%, transparent)",
      }}
    />
  );
}

/** Coin en équerre, comme les lignes d'un terrain. */
function Corner({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`pointer-events-none absolute h-10 w-10 border-cyan-spovio ${className}`} />;
}

export function HomeReplay() {
  const { t } = useTranslation();
  const still = useReducedMotion();
  const title = t("home.replay.title", { returnObjects: true }) as string[];
  const products = t("home.replay.products", { returnObjects: true }) as Product[];

  const reveal = still
    ? {}
    : { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } };

  return (
    <section className="relative overflow-hidden bg-night text-ink py-20 md:py-28">
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* points sur les côtés du cadre */}
        <Dots className="-left-6 -top-10 h-56 w-56 sm:h-72 sm:w-72" />
        <Dots className="-right-6 -bottom-12 h-56 w-56 sm:h-80 sm:w-80" />

        <motion.div {...reveal} className="relative">
          {/* équerres aux coins */}
          <Corner className="-left-3 -top-3 border-l-2 border-t-2 rounded-tl-[30px]" />
          <Corner className="-right-3 -bottom-3 border-r-2 border-b-2 rounded-br-[30px]" />

          <div className="group relative grid overflow-hidden rounded-[28px] border border-night-line bg-night-card shadow-[0_30px_80px_-30px_rgba(14,165,233,.35)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            {/* photo : se fond dans la carte au lieu d'être collée */}
            <div className="relative aspect-[879/566] overflow-hidden lg:aspect-auto">
              <img
                src={photo}
                alt={t("home.replay.photo")}
                width={879}
                height={566}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-[72%_50%] transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night-card via-transparent to-transparent lg:bg-gradient-to-l" />
              {/* badge d'enregistrement */}
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold tracking-wider text-white backdrop-blur-sm">
                <span className="relative flex h-2.5 w-2.5">
                  {!still && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-70" />}
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                </span>
                REC
                <span className="font-mono text-white/75">00:42:17</span>
              </div>
              {/* ligne de « scan » qui balaie la photo */}
              {!still && (
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-cyan-spovio/15 to-transparent"
                  animate={{ top: ["-20%", "110%"] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "linear", repeatDelay: 1.5 }}
                />
              )}
            </div>

            <div className="relative p-6 sm:p-10 xl:p-14">
              <h2 className="home-h2 lg:!text-[clamp(2.1rem,3.3vw,3.2rem)]">
                <span>{title[0]}</span>
                <span className="text-cyan-ink">{title[1]}</span>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-night-soft">{t("home.replay.text")}</p>
              <ul className="mt-10 border-t border-night-line">
                {products.map((p, i) => (
                  <motion.li
                    key={p.name}
                    {...(still ? {} : { initial: { opacity: 0, x: 20 }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true }, transition: { delay: 0.25 + i * 0.08, duration: 0.45 } })}
                    className="flex flex-wrap items-baseline gap-x-3 border-b border-night-line py-4"
                  >
                    <span className={`font-sport text-xl font-semibold ${p.on ? "text-cyan-ink" : "text-ink"}`}>{p.name}</span>
                    <span className="text-night-soft">{p.sport}</span>
                    <span className={`ml-auto flex items-center gap-1.5 text-sm ${p.on ? "text-ink" : "text-night-soft"}`}>
                      {p.on && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                      {p.on ? t("home.replay.available") : t("home.replay.soon")}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
