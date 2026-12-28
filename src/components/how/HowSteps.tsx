import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { QrCode, Video, Cloud, Film, Share2, BarChart3 } from "lucide-react";
import { prefersMotion } from "@/components/home/motion";

const ICONS = [QrCode, Video, Cloud, Film, Share2, BarChart3];
type Item = { title: string; desc: string; soon?: boolean };

/**
 * Les étapes en zigzag : la balle descend d'étape en étape en suivant le défilement,
 * et chaque étape s'allume quand la balle l'atteint (même principe que l'accueil).
 */
export function HowSteps() {
  const { t } = useTranslation();
  const title = t("howPage.steps.title", { returnObjects: true }) as string[];
  const items = t("howPage.steps.items", { returnObjects: true }) as Item[];
  const wrap = useRef<HTMLDivElement>(null);
  const guide = useRef<SVGPathElement>(null);
  const line = useRef<SVGPathElement>(null);
  const ball = useRef<SVGGElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const box = wrap.current, g = guide.current, l = line.current, b = ball.current;
    if (!box || !g || !l || !b) return;
    let total = 0, cur = 0, raf = 0;
    let stopY: number[] = [], stopLen: number[] = [], startY = 0;
    const motion = prefersMotion();

    // longueur de trajet qui correspond au milieu bas de l'écran
    const target = () => {
      if (!motion) return total;
      const r = box.getBoundingClientRect();
      const y = window.innerHeight * 0.62 - r.top;
      if (y <= startY) return 0;
      if (y >= stopY[stopY.length - 1]) return total;
      if (y < stopY[0]) return stopLen[0] * (y - startY) / (stopY[0] - startY);
      const i = stopY.findIndex((s, n) => y >= s && y < stopY[n + 1]);
      return stopLen[i] + (stopLen[i + 1] - stopLen[i]) * (y - stopY[i]) / (stopY[i + 1] - stopY[i]);
    };
    const render = () => {
      l.style.strokeDasharray = `${cur} ${total + 10}`;
      const p = g.getPointAtLength(cur);
      b.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${cur * 0.9})`);
      setReached(stopLen.filter((s) => cur >= s - 4).length - 1);
    };
    const tick = () => {
      raf = 0;
      const to = target();
      cur += (to - cur) * 0.14;
      if (Math.abs(to - cur) < 0.5) cur = to;
      render();
      if (cur !== to) raf = requestAnimationFrame(tick);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const layout = () => {
      const o = box.getBoundingClientRect();
      const pts = Array.from(box.querySelectorAll<HTMLElement>("[data-stop]")).map((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
      });
      if (!pts.length) return;
      const amp = o.width >= 768 ? 150 : 26; // largeur du zigzag de la balle
      startY = pts[0].y - 90;
      const parts = [`M ${pts[0].x} ${startY} L ${pts[0].x} ${pts[0].y}`];
      pts.slice(1).forEach((p, i) => {
        const a = pts[i], dy = p.y - a.y, s = (i % 2 ? -1 : 1) * amp;
        parts.push(`C ${a.x + s} ${a.y + dy * 0.3} ${p.x + s} ${p.y - dy * 0.3} ${p.x} ${p.y}`);
      });
      stopLen = parts.map((_, i) => { g.setAttribute("d", parts.slice(0, i + 1).join(" ")); return g.getTotalLength(); });
      stopY = pts.map((p) => p.y);
      total = g.getTotalLength();
      l.setAttribute("d", parts.join(" "));
      if (!motion) cur = total;
      render();
      ask();
    };

    const ro = new ResizeObserver(layout);
    ro.observe(box);
    window.addEventListener("scroll", ask, { passive: true });
    layout();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("scroll", ask); };
  }, [items.length]);

  return (
    <section id="steps" className="bg-night text-ink py-16 md:py-24 scroll-mt-16 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <h2 className="home-h2">
          <span>{title[0]}</span>
          <span className="text-cyan-ink">{title[1]}</span>
        </h2>

        <div ref={wrap} className="relative mt-20 md:mt-24 pb-4">
          <ol className="relative grid gap-16 md:gap-6">
            {items.map((s, i) => {
              const Icon = ICONS[i] ?? QrCode;
              const on = i <= reached;
              const right = i % 2 === 1;
              return (
                <li key={s.title} className="relative pl-16 md:pl-0 md:grid md:grid-cols-2 md:gap-28 md:min-h-[190px] md:last:min-h-0">
                  {/* point d'arrêt de la balle : à gauche sur téléphone, au centre sur grand écran */}
                  <span
                    data-stop
                    aria-hidden="true"
                    className={`absolute left-[13px] top-3 md:left-1/2 md:-translate-x-1/2 md:top-6 w-3.5 h-3.5 rounded-full transition-colors duration-300 ${on ? "bg-cyan-spovio" : "bg-night-line"}`}
                  />
                  <div className={right ? "md:col-start-2" : "md:col-start-1 md:text-right md:flex md:flex-col md:items-end"}>
                    <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl border-2 transition-all duration-500 ${on ? "border-cyan-spovio text-cyan-ink bg-cyan-spovio/10 scale-100" : "border-night-line text-night-soft scale-90"}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className={`mt-5 font-sport font-semibold tracking-[-0.03em] text-3xl md:text-4xl transition-colors duration-300 ${on ? "text-ink" : "text-night-soft"}`}>
                      <span className="text-cyan-ink">{String(i + 1).padStart(2, "0")}</span> {s.title}
                    </h3>
                    {s.soon && (
                      <span className="mt-3 inline-block px-3 py-1 rounded-full border border-cyan-spovio/40 text-sm font-semibold text-cyan-ink">
                        {t("howPage.steps.soon")}
                      </span>
                    )}
                    <p className="mt-3 text-lg leading-relaxed text-night-soft max-w-[28rem]">{s.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <svg aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible pointer-events-none">
            <path ref={guide} fill="none" stroke="hsl(var(--night-line))" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
            <path ref={line} fill="none" stroke="rgb(var(--cyan-ink))" strokeWidth="3" strokeLinecap="round" />
            <g ref={ball}>
              <circle r="15" fill="#D3E438" />
              <path d="M-10 -11c6 6 6 16 0 22M10 -11c-6 6-6 16 0 22" fill="none" stroke="#fff" strokeWidth="2.2" />
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
