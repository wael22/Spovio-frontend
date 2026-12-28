import { useTranslation } from "react-i18next";
import photo from "@/assets/padel-replay.webp";

type Product = { name: string; sport: string; on: boolean };

export function HomeReplay() {
  const { t } = useTranslation();
  const title = t("home.replay.title", { returnObjects: true }) as string[];
  const products = t("home.replay.products", { returnObjects: true }) as Product[];

  return (
    <section className="bg-night text-ink py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] bg-night-card">
          <div className="relative aspect-[879/566] lg:aspect-auto">
            <img src={photo} alt={t("home.replay.photo")} width={879} height={566} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover object-[72%_50%]" />
          </div>

          <div className="p-6 sm:p-10 xl:p-14">
            <h2 className="home-h2 lg:!text-[clamp(2.4rem,3.9vw,3.6rem)]">
              <span>{title[0]}</span>
              <span className="text-cyan-ink">{title[1]}</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-night-soft">{t("home.replay.text")}</p>
            <ul className="mt-10 border-t border-night-line">
              {products.map((p) => (
                <li key={p.name} className="flex flex-wrap items-baseline gap-x-3 py-4 border-b border-night-line">
                  <span className={`font-sport font-semibold text-xl ${p.on ? "text-cyan-ink" : "text-ink"}`}>{p.name}</span>
                  <span className="text-night-soft">{p.sport}</span>
                  <span className={`ml-auto text-sm ${p.on ? "text-ink" : "text-night-soft"}`}>{p.on ? t("home.replay.available") : t("home.replay.soon")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
