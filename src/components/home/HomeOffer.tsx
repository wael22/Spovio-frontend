import { useTranslation } from "react-i18next";

export function HomeOffer() {
  const { t } = useTranslation();
  const title = t("home.offer.title", { returnObjects: true }) as string[];
  const items = t("home.offer.items", { returnObjects: true }) as { title: string; desc: string }[];

  return (
    <section id="features" className="bg-night text-ink py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-20">
        <h2 className="home-h2">
          <span>{title[0]}</span>
          <span className="text-cyan-ink">{title[1]}</span>
        </h2>
        <dl className="border-t border-night-line">
          {items.map((item) => (
            <div key={item.title} className="grid gap-1 md:grid-cols-2 md:gap-8 py-6 border-b border-night-line">
              <dt className="font-sport font-semibold tracking-[-0.02em] text-2xl leading-tight">{item.title}</dt>
              <dd className="text-lg leading-relaxed text-night-soft">{item.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
