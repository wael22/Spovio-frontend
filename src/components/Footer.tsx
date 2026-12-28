import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import wordmark from "@/assets/spovio-wordmark-white.webp";

export function Footer() {
  const { t } = useTranslation();
  const linkClass = "home-link inline-block py-1.5";

  const columns = [
    [
      { label: t("nav.howItWorks"), to: "/how-it-works" },
      { label: t("home.nav.analysis"), to: "/ai-features" },
      { label: t("footer.links.forClubs"), to: "/contact?type=club" },
    ],
    [
      { label: t("nav.about"), to: "/about" },
      { label: t("nav.contact"), to: "/contact" },
    ],
    [
      { label: t("footer.links.privacy"), to: "/privacy" },
      { label: t("footer.links.terms"), to: "/terms" },
    ],
  ];

  return (
    <footer id="contact" className="bg-night text-ink pt-16 pb-10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <img src={wordmark} alt="Spovio" loading="lazy" className="h-7 w-auto brightness-0 dark:brightness-100" />
            <p className="mt-4 max-w-xs">{t("home.footer.description")}</p>
          </div>
          {columns.map((links, i) => (
            <ul key={i}>
              {links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>{link.label}</Link>
                </li>
              ))}
            </ul>
          ))}
          <ul>
            <li><a href="https://www.instagram.com/spovio_/" className={linkClass}>Instagram</a></li>
            <li><a href="https://www.youtube.com/@Spovio-w9j" className={linkClass}>YouTube</a></li>
          </ul>
        </div>
        <p className="mt-14 text-sm">{t("footer.copyright", { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
