import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { BarChart3, MapPin, Activity, Sparkles, Clock, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prefersMotion } from "@/components/home/motion";
import { AnalysisShot, type Stats } from "@/components/how/AnalysisShot";
import "@/components/how/howText";
import "@/components/how/how.css";

const ICONS = [BarChart3, MapPin, Activity, Sparkles, Clock, TrendingUp];

const AIFeaturesPage = () => {
  const { t, i18n } = useTranslation();
  const [playing, setPlaying] = useState(prefersMotion);
  const [stats, setStats] = useState<Stats>({ distance: 0.38, top: 104, shots: 45 });
  const title = t("aiPage.hero.title", { returnObjects: true }) as string[];
  const fTitle = t("aiPage.features.title", { returnObjects: true }) as string[];
  const items = t("aiPage.features.items", { returnObjects: true }) as { title: string; desc: string }[];
  const num = (n: number, d = 0) => n.toLocaleString(i18n.language, { minimumFractionDigits: d, maximumFractionDigits: d });

  return (
    <div className="font-public min-h-screen bg-night">
      <Navbar />
      <main>
        {/* En-tête : titre à gauche, analyse animée à droite */}
        <section className="relative bg-night text-ink overflow-hidden">
          <div className="absolute -top-40 right-0 w-[60rem] h-[60rem] rounded-full bg-cyan-spovio/10 blur-[160px] pointer-events-none" />
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">
            <path className="how-court-line" d="M760 -40 L1500 860" stroke="hsl(var(--ink) / .07)" strokeWidth="14" fill="none" />
            <path className="how-court-line" d="M1060 -40 L1500 480" stroke="hsl(var(--ink) / .05)" strokeWidth="8" fill="none" />
          </svg>
          <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10 pt-28 pb-20 lg:pt-36 lg:pb-28 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center">
            <div>
              <h1 className="how-lines font-sport font-semibold text-[clamp(3.1rem,7vw,7rem)] leading-[0.95] tracking-[-0.055em]">
                <span><span>{title[0]}</span></span>
                <span><span className="text-cyan-ink">{title[1]}</span></span>
              </h1>
              <p className="mt-7 max-w-[34rem] text-lg md:text-xl leading-relaxed text-ink/90">{t("aiPage.hero.subtitle")}</p>
              <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <Link to="/auth?mode=signup" className="home-btn bg-cyan-spovio text-deep hover:bg-ink hover:text-night">{t("aiPage.hero.cta")}</Link>
                <a href="#features" className="home-link py-3 text-lg font-semibold text-center">{t("aiPage.hero.see")}</a>
              </div>
            </div>

            <div className="relative">
              <div className="[perspective:1400px]">
                <div style={{ transform: "rotateX(24deg) rotateZ(3deg)", transformOrigin: "50% 60%" }} className="rounded-2xl overflow-hidden ring-1 ring-night-line bg-[hsl(222_47%_9%)] shadow-[0_40px_120px_-30px_rgba(14,165,233,.35)]">
                  <AnalysisShot playing={playing} label={t("aiPage.hero.court")} onStats={setStats} />
                </div>
              </div>
              {/* chiffres sous le terrain */}
              <div className="mt-6 lg:mt-8 grid grid-cols-3 border-t border-night-line">
                {[
                  { v: `${num(stats.distance, 2)} km`, l: t("aiPage.hero.distance") },
                  { v: `${stats.top} km/h`, l: t("aiPage.hero.top") },
                  { v: num(stats.shots), l: t("aiPage.hero.shots") },
                ].map((s, i) => (
                  <div key={i} className={`pt-4 ${i ? "pl-4 border-l border-night-line" : "pr-4"}`}>
                    <div className="font-sport font-semibold tracking-[-0.03em] text-2xl md:text-3xl text-cyan-ink tabular-nums">{s.v}</div>
                    <div className="mt-1 text-sm text-night-soft">{s.l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-end text-sm text-night-soft">
                <button type="button" onClick={() => setPlaying((p) => !p)} className="home-link min-h-[44px]">
                  {playing ? t("aiPage.hero.pause") : t("aiPage.hero.play")}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Les fonctionnalités à venir */}
        <section id="features" className="bg-night text-ink py-16 md:py-24 scroll-mt-16">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <h2 className="home-h2">
              <span>{fTitle[0]}</span>
              <span className="text-cyan-ink">{fTitle[1]}</span>
            </h2>
            <ul className="mt-14 grid gap-px bg-night-line border border-night-line sm:grid-cols-2 lg:grid-cols-3">
              {items.map((f, i) => {
                const Icon = ICONS[i] ?? Sparkles;
                return (
                  <motion.li
                    key={f.title}
                    initial={prefersMotion() ? { opacity: 0, y: 24 } : false}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                    className="group relative bg-night p-7 md:p-9 transition-colors hover:bg-night-card"
                  >
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl border-2 border-night-line text-cyan-ink transition-colors group-hover:border-cyan-spovio">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="mt-6 font-sport font-semibold tracking-[-0.03em] text-2xl md:text-3xl">{f.title}</h3>
                    <p className="mt-3 text-lg leading-relaxed text-night-soft">{f.desc}</p>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Appel à l'action */}
        <section className="bg-cyan-spovio text-deep py-16 md:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <h2 className="home-h2 !text-deep">{t("aiPage.cta.title")}</h2>
            <div>
              <p className="text-lg md:text-xl leading-relaxed">{t("aiPage.cta.subtitle")}</p>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <Link to="/auth?mode=signup" className="home-btn bg-deep text-white hover:bg-white hover:text-deep">{t("aiPage.cta.signup")}</Link>
                <Link to="/how-it-works" className="py-3 text-lg font-semibold underline underline-offset-8 decoration-2 hover:decoration-white">{t("aiPage.cta.how")}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AIFeaturesPage;
