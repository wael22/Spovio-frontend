import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { prefersMotion } from "@/components/home/motion";
import { SplitInterlude } from "@/components/how/SplitInterlude";
import "@/components/how/howText";
import "@/components/how/how.css";

const VALUES = ["innovation", "accessibility", "performance", "passion", "community"];
const YEARS = ["2025", "2026", "2027", "2028"];
const NOW = "2026";
// retire les émojis et les marqueurs de début de ligne des étapes du parcours
const clean = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").trim();

const rise = (i = 0) =>
  prefersMotion()
    ? { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.5, delay: i * 0.08 } }
    : {};

const AboutPage = () => {
  const { t } = useTranslation();
  const words = t("aboutPage.hero.words", { returnObjects: true }) as string[];
  const storyTitle = t("aboutPage.story.title", { returnObjects: true }) as string[];
  const tlTitle = t("aboutPage.timeline.title", { returnObjects: true }) as string[];
  // étapes du parcours, nettoyées ; l'application mobile passe de 2026 à 2027
  const rawItems = (y: string) => {
    const raw = t(`pages.about.timeline.${y}.items`, { returnObjects: true });
    return (Array.isArray(raw) ? (raw as string[]) : []).map(clean).filter((x) => x && !/^(accompli|achieved)$/i.test(x));
  };
  const isApp = (x: string) => /ios/i.test(x) && /android/i.test(x);
  const itemsOf = (y: string) => {
    if (y === "2026") return rawItems(y).filter((x) => !isApp(x));
    if (y === "2027") return [...rawItems("2026").filter(isApp), ...rawItems(y)];
    return rawItems(y);
  };

  return (
    <div className="font-public min-h-screen bg-night">
      <Navbar />
      <main>
        {/* En-tête : « À propos / de Spovio », la raquette, la balle, puis la mission */}
        <SplitInterlude as="header" left={words[0]} right={words[1]}>
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{t("pages.about.mission.title")}</p>
          <p className="mt-3 font-sport font-semibold tracking-[-0.03em] text-[clamp(1.25rem,min(3vw,4.2vh),2.4rem)] leading-tight">
            {t("pages.about.mission.description")}
          </p>
        </SplitInterlude>

        {/* Histoire + valeurs */}
        <section className="bg-night text-ink py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-20">
            <div>
              <h2 className="home-h2">
                <span>{storyTitle[0]}</span>
                <span className="text-cyan-ink">{storyTitle[1]}</span>
              </h2>
              <p className="mt-6 max-w-[32rem] text-lg leading-relaxed text-night-soft">{t("pages.about.hero.description")}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-night-soft">{t("aboutPage.story.values")}</h3>
              <dl className="mt-4 border-t border-night-line">
                {VALUES.map((v, i) => (
                  <motion.div key={v} {...rise(i)} className="grid gap-1 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-8 py-5 border-b border-night-line">
                    <dt className="font-sport font-semibold tracking-[-0.02em] text-2xl leading-tight">
                      <span className="text-cyan-ink mr-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      {t(`pages.about.values.items.${v}.title`)}
                    </dt>
                    <dd className="text-lg leading-relaxed text-night-soft">{t(`pages.about.values.items.${v}.description`)}</dd>
                  </motion.div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Parcours : 4 années côte à côte */}
        <section className="bg-night text-ink py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <h2 className="home-h2">
              <span>{tlTitle[0]}</span>
              <span className="text-cyan-ink">{tlTitle[1]}</span>
            </h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-4 md:gap-0">
              {YEARS.map((y, i) => {
                const items = itemsOf(y);
                const past = y < NOW, now = y === NOW;
                return (
                  <motion.li key={y} {...rise(i)} className="relative pl-8 md:pl-0 md:pr-8 md:pt-10 border-l-2 md:border-l-0 md:border-t-2 border-night-line">
                    <span className={`absolute -left-[9px] top-1 md:left-0 md:-top-[9px] w-4 h-4 rounded-full ${past || now ? "bg-cyan-spovio" : "bg-night-line"} ${now ? "ring-4 ring-cyan-spovio/30" : ""}`} />
                    <div className="flex items-baseline gap-3">
                      <span className="font-sport font-semibold tracking-[-0.04em] text-5xl text-cyan-ink tabular-nums">{y}</span>
                      {(past || now) && <span className="text-sm font-semibold text-night-soft">{past ? t("aboutPage.timeline.done") : t("aboutPage.timeline.now")}</span>}
                    </div>
                    <h3 className="mt-3 font-sport font-semibold tracking-[-0.02em] text-2xl">{t(`pages.about.timeline.${y}.title`)}</h3>
                    <ul className="mt-3 space-y-1.5 text-night-soft">
                      {items.map((it) => <li key={it}>{it}</li>)}
                    </ul>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Appel à l'action */}
        <section className="bg-cyan-spovio text-deep py-16 md:py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <h2 className="home-h2 !text-deep">{t("pages.about.cta.title")}</h2>
            <div>
              <p className="text-lg md:text-xl leading-relaxed">{t("pages.about.cta.description")}</p>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <Link to="/auth?mode=signup" className="home-btn bg-deep text-white hover:bg-white hover:text-deep">{t("nav.signup")}</Link>
                <Link to="/contact" className="py-3 text-lg font-semibold underline underline-offset-8 decoration-2 hover:decoration-white">{t("aboutPage.cta.contact")}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AboutPage;
