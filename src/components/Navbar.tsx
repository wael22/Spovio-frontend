import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import wordmark from "@/assets/spovio-wordmark-white.webp";

export function Navbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { href: "/how-it-works", label: t("nav.howItWorks") },
    { href: "/ai-features", label: t("home.nav.analysis") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];
  const linkClass = "home-link font-medium";
  const tools = (
    <div className="flex items-center [&_button]:text-ink [&_button:hover]:bg-ink/10 [&_svg]:text-ink">
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-night text-ink border-b border-night-line">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="py-2 home-link">
            <img src={wordmark} alt="Spovio" className="h-6 md:h-7 w-auto brightness-0 dark:brightness-100" />
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link key={link.href} to={link.href} className={linkClass} aria-current={pathname === link.href ? "page" : undefined}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-5">
            {tools}
            <Link to="/auth?mode=login" className={linkClass}>
              {t("nav.login")}
            </Link>
            <Link to="/auth" className="home-btn !min-h-[44px] !px-5 !text-base bg-cyan-spovio text-deep hover:bg-ink hover:text-deep">
              {t("nav.signup")}
            </Link>
          </div>

          <div className="flex lg:hidden items-center gap-1">
            {tools}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-expanded={isOpen}
              aria-controls="menu-mobile"
              className="min-h-[44px] px-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
            >
              {isOpen ? t("home.nav.close") : t("home.nav.menu")}
            </button>
          </div>
        </div>

        {isOpen && (
          <div id="menu-mobile" className="lg:hidden pt-2 pb-6 flex flex-col min-h-[calc(100dvh-4rem)] md:min-h-[calc(100dvh-5rem)]">
            {navLinks.map((link) => (
              <Link key={link.href} to={link.href} onClick={() => setIsOpen(false)} className="py-3 text-xl font-medium">
                {link.label}
              </Link>
            ))}
            <Link to="/auth?mode=login" onClick={() => setIsOpen(false)} className="py-3 text-xl font-medium">
              {t("nav.login")}
            </Link>
            <Link to="/auth" onClick={() => setIsOpen(false)} className="home-btn mt-3 bg-cyan-spovio text-deep">
              {t("nav.signup")}
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
