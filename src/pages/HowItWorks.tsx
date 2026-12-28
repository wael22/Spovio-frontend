import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prefersMotion } from "@/components/home/motion";
import { CourtShot } from "@/components/how/CourtShot";
import { HowSteps } from "@/components/how/HowSteps";
import "@/components/how/howText";
import "@/components/how/how.css";

const STATS = [
  { value: "<10s", key: "custom1" },
  { value: "1080p", key: "custom2" },
  { value: "∞", key: "custom3" },
  { value: "1-Clic", key: "custom4" },
];

const HowItWorksPage = () => {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(prefersMotion);
  const title = t("howPage.hero.title", { returnObjects: true }) as string[];

  return (
    <div className="font-public min-h-screen bg-night">
      <Navbar />
      <main>
        {/* En-tête : titre à gauche, terrain animé à droite */}
        <section className="relative bg-night text-ink overflow-hidden">
          <div className="absolute -top-40 right-0 w-[60rem] h-[60rem] rounded-full bg-cyan-spovio/10 blur-[160px] pointer-events-none" />
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice">
            <path className="how-court-line" d="M760 -40 L1500 860" stroke="hsl(var(--ink) / .07)" strokeWidth="14" fill="none" />
            <path className="how-court-line" d="M1060 -40 L1500 480" stroke="hsl(var(--ink) / .05)" strokeWidth="8" fill="none" />
          </svg>
          <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10 pt-28 pb-16 lg:pt-36 lg:pb-24 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center">
            <div>
              <h1 className="how-lines font-sport font-semibold text-[clamp(3.1rem,7vw,7rem)] leading-[0.95] tracking-[-0.055em]">
                <span><span>{title[0]}</span></span>
                <span><span className="text-cyan-ink">{title[1]}</span></span>
              </h1>
              <p className="mt-7 max-w-[34rem] text-lg md:text-xl leading-relaxed text-ink/90">{t("howPage.hero.subtitle")}</p>
              <div className="mt-9 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <Link to="/auth" className="home-btn bg-cyan-spovio text-deep hover:bg-ink hover:text-deep">{t("howPage.hero.signup")}</Link>
                <a href="#steps" className="home-link py-3 text-lg font-semibold text-center">{t("howPage.hero.steps")}</a>
              </div>
            </div>

            <div className="relative">
              {/* le terrain est incliné comme vu depuis les tribunes */}
              <div className="[perspective:1400px]">
                <div style={{ transform: "rotateX(24deg) rotateZ(-3deg)", transformOrigin: "50% 60%" }} className="rounded-2xl overflow-hidden ring-1 ring-night-line bg-night-card shadow-[0_40px_120px_-30px_rgba(14,165,233,.35)]">
                  <CourtShot playing={playing} label={t("howPage.hero.court")} />
                </div>
              </div>
              <div className="absolute top-3 left-3 flex items-center gap-2 rounded-md bg-night/80 px-3 py-1.5 text-sm font-semibold backdrop-blur">
                <span className={`w-2.5 h-2.5 rounded-full bg-[#FF3B3B] ${playing ? "animate-pulse" : ""}`} />
                REC
              </div>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="home-link absolute -bottom-10 right-0 min-h-[44px] text-sm"
              >
                {playing ? t("howPage.hero.pause") : t("howPage.hero.play")}
              </button>
            </div>
          </div>
        </section>

        <HowSteps />

        {/* Chiffres */}
        <section className="bg-night text-ink py-16 md:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <h2 className="sr-only">{t("howPage.stats.title")}</h2>
            <dl className="grid grid-cols-2 lg:grid-cols-4 border-t border-night-line">
              {STATS.map((s, i) => (
                <div key={s.key} className={`flex flex-col-reverse justify-end py-8 lg:py-10 ${i % 2 ? "pl-6" : "pr-6"} lg:px-8 lg:first:pl-0 border-b border-night-line lg:border-b-0 ${i ? "lg:border-l lg:border-night-line" : ""}`}>
                  <dt className="mt-2 text-night-soft text-lg">{t(`landing.howItWorks.stats.${s.key}`)}</dt>
                  <dd className="font-sport font-semibold tracking-[-0.04em] text-5xl md:text-6xl text-cyan-ink">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Appel à l'action */}
        <section className="bg-cyan-spovio text-deep py-16 md:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <h2 className="home-h2 !text-deep">{t("howPage.cta.title")}</h2>
            <div>
              <p className="text-lg md:text-xl leading-relaxed">{t("howPage.cta.subtitle")}</p>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <Link to="/auth" className="home-btn bg-deep text-white hover:bg-white hover:text-deep">{t("howPage.cta.signup")}</Link>
                <Link to="/contact?type=club" className="py-3 text-lg font-semibold underline underline-offset-8 decoration-2 hover:decoration-white">{t("howPage.cta.club")}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default HowItWorksPage;
