import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

// L'ancre #pricing est conservée : la page Contact y renvoie.
export function HomeClubs() {
  const { t } = useTranslation();

  return (
    <section id="pricing" className="bg-cyan-spovio text-deep py-16 md:py-20">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
        <h2 className="home-h2 !text-deep">{t("home.clubs.title")}</h2>
        <div>
          <p className="text-lg md:text-xl leading-relaxed">{t("home.clubs.subtitle")}</p>
          <Link to="/contact?type=club" className="home-btn mt-6 bg-deep text-white hover:bg-white hover:text-deep">{t("home.clubs.cta")}</Link>
        </div>
      </div>
    </section>
  );
}
