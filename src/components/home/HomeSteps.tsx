import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { prefersMotion } from "./motion";

/** La trajectoire de la balle se dessine d'étape en étape, au rythme du défilement. */
export function HomeSteps() {
  const { t } = useTranslation();
  const title = t("home.steps.title", { returnObjects: true }) as string[];
  const items = t("home.steps.items", { returnObjects: true }) as { title: string; desc: string }[];
  const wrap = useRef<HTMLDivElement>(null);
  const guide = useRef<SVGPathElement>(null);
  const line = useRef<SVGPathElement>(null);
  const ball = useRef<SVGGElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const box = wrap.current, g = guide.current, l = line.current, b = ball.current;
    if (!box || !g || !l || !b) return;
    let total = 0, stops: number[] = [], cur = 0, raf = 0;
    const motion = prefersMotion();

    const target = () => {
      if (!motion) return 1;
      const r = box.getBoundingClientRect();
      const vh = window.innerHeight;
      const from = vh * 0.85, to = vh * 0.5 - r.height * 0.45;
      return Math.min(1, Math.max(0, (from - r.top) / (from - to)));
    };
    const render = () => {
      const len = total * cur;
      l.style.strokeDasharray = `${len} ${total + 10}`;
      const p = g.getPointAtLength(len);
      b.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${len * 0.9})`);
      setReached(stops.filter((s) => len >= s - 4).length - 1);
    };
    const tick = () => {
      raf = 0;
      const to = target();
      cur += (to - cur) * 0.12;
      if (Math.abs(to - cur) < 0.0008) cur = to;
      render();
      if (cur !== to) raf = requestAnimationFrame(tick);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const layout = () => {
      const o = box.getBoundingClientRect();
      const pts = Array.from(box.querySelectorAll<HTMLElement>("[data-stop]")).map((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.left - o.left + r.width / 2, y: r.top - o.top - 10 };
      });
      if (!pts.length) return;
      const row = pts.length < 2 || Math.abs(pts[1].y - pts[0].y) < 10;
      const parts = row ? [`M ${pts[0].x - 26} ${pts[0].y - 210} Q ${pts[0].x - 8} ${pts[0].y - 120} ${pts[0].x} ${pts[0].y}`] : [`M ${pts[0].x} ${pts[0].y - 60} L ${pts[0].x} ${pts[0].y}`];
      pts.slice(1).forEach((p, i) => {
        const a = pts[i];
        parts.push(row ? `Q ${(a.x + p.x) / 2} ${p.y - (i ? 250 : 350)} ${p.x} ${p.y}` : `C ${a.x + 40} ${a.y + (p.y - a.y) * 0.15} ${a.x + 40} ${a.y + (p.y - a.y) * 0.75} ${p.x} ${p.y}`);
      });
      stops = parts.map((_, i) => { g.setAttribute("d", parts.slice(0, i + 1).join(" ")); return g.getTotalLength(); });
      total = g.getTotalLength();
      l.setAttribute("d", parts.join(" "));
      if (!motion) cur = 1;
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
    <section id="how-it-works" className="bg-night text-ink py-16 md:py-24 scroll-mt-16 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <h2 className="home-h2">
          <span>{title[0]}</span>
          <span className="text-cyan-ink">{title[1]}</span>
        </h2>
        <div ref={wrap} className="relative mt-20 md:mt-16 md:pt-52">
          <ol className="grid gap-14 md:grid-cols-3 md:gap-0">
            {items.map((s, i) => (
              <li key={s.title} className="relative pl-20 md:pl-0 md:pr-10 md:border-t-2 md:border-night-line md:pt-10">
                <span data-stop aria-hidden="true" className={`absolute left-3 top-2 md:left-0 md:-top-[7px] w-3 h-3 rounded-full transition-colors duration-300 ${i <= reached ? "bg-cyan-spovio" : "bg-night-line"}`} />
                <h3 className={`font-sport font-semibold tracking-[-0.03em] text-3xl md:text-4xl transition-colors duration-300 ${i <= reached ? "text-ink" : "text-night-soft"}`}>{i + 1}. {s.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-night-soft max-w-[25rem]">{s.desc}</p>
              </li>
            ))}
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
