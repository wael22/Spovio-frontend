import { useEffect, useRef, type ReactNode } from "react";
import { prefersMotion } from "@/components/home/motion";
import { PadelBall, PadelRacket } from "./PadelGear";

/**
 * Terrain vu du dessus, fixé à l'écran pendant un court défilement :
 * les deux gros mots s'écartent, la raquette arrive en tournant, la balle vient la frapper
 * et repart, puis le texte (children) apparaît sous la raquette.
 */
export function SplitInterlude({ left, right, children, as: Tag = "section" }: { left: string; right: string; children?: ReactNode; as?: "section" | "header" }) {
  const box = useRef<HTMLElement>(null);
  const l = useRef<HTMLSpanElement>(null);
  const r = useRef<HTMLSpanElement>(null);
  const racket = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const court = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    const ease = (x: number) => 1 - Math.pow(1 - x, 3);
    const render = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      const p = prefersMotion() ? clamp(-rect.top / Math.max(1, run)) : 1;
      const a = ease(clamp(p / 0.32));                 // mots + raquette : très vite
      const rk = racket.current, L = l.current, R = r.current;
      if (rk && L && R) {
        const narrow = el.clientWidth < 768;
        const half = narrow ? rk.offsetHeight * 0.5 : rk.offsetWidth / 2;
        const gap = 6 + a * (half + (narrow ? 8 : 26));
        L.style.transform = narrow ? `translate(-50%, calc(-100% - ${gap}px))` : `translate(calc(-100% - ${gap}px), -50%)`;
        R.style.transform = narrow ? `translate(-50%, ${gap}px)` : `translate(${gap}px, -50%)`;
        // la raquette arrive en tournant, puis recule légèrement au moment de la frappe
        const hit = clamp((p - 0.42) / 0.06), recoil = Math.sin(Math.PI * hit) * 7;
        rk.style.transform = `translate(-50%, -50%) perspective(900px) rotateY(${(1 - a) * 75}deg) rotateX(${(1 - a) * 20}deg) scale(${0.2 + 0.8 * a}) rotate(${(1 - a) * -50 + recoil}deg)`;
        rk.style.opacity = String(clamp(a * 2.5));
      }
      // la balle : arrive d'en bas à gauche, frappe le tamis, repart en haut à droite
      const b = ball.current;
      if (b) {
        const vw = el.clientWidth, vh = window.innerHeight;
        const inn = clamp((p - 0.3) / 0.14), out = clamp((p - 0.44) / 0.2);
        let x: number, y: number, s: number;
        if (out <= 0) { x = -0.55 * vw * (1 - inn); y = 0.45 * vh * (1 - inn) - 0.22 * vh * Math.sin(Math.PI * inn) * 0.6; s = 1.6 - 0.6 * inn; }
        else { x = 0.6 * vw * out; y = -0.55 * vh * out - 0.12 * vh * Math.sin(Math.PI * out); s = 1 + 0.9 * out; }
        b.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${s}) rotate(${p * 900}deg)`;
        b.style.opacity = inn > 0 && out < 1 ? "1" : "0";
      }
      if (flash.current) {
        const f = clamp((p - 0.44) / 0.08);
        flash.current.style.opacity = f > 0 && f < 1 ? String(1 - f) : "0";
        flash.current.style.transform = `translate(-50%, -50%) scale(${0.4 + 2.2 * f})`;
      }
      if (text.current) {
        const t = clamp((p - 0.5) / 0.2);
        text.current.style.opacity = String(prefersMotion() ? t : 1);
        text.current.style.transform = `translate(-50%, ${(1 - t) * 24}px)`;
      }
      if (court.current) court.current.style.transform = `scale(${1.12 - 0.12 * p})`;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(render); };
    render();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);

  const word = "how-split-word absolute left-1/2 top-[38%] text-white whitespace-nowrap will-change-transform [text-shadow:0_6px_30px_rgba(0,0,0,.3)] text-[clamp(3rem,15vw,9rem)] md:text-[clamp(3rem,6.5vw,8rem)]";

  return (
    <Tag ref={box as never} className="relative h-[165vh] bg-[hsl(205_70%_32%)]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* terrain vu du dessus */}
        <div ref={court} className="absolute inset-0 will-change-transform" aria-hidden="true">
          <div className="absolute inset-0 bg-[linear-gradient(115deg,hsl(205_70%_28%)_0%,hsl(205_70%_37%)_55%,hsl(195_80%_42%)_100%)]" />
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
            <g stroke="rgba(255,255,255,.85)" strokeWidth="10" fill="none">
              <path d="M1100 -50 L1650 600" />
              <path d="M820 -50 L1650 930" />
              <path d="M-50 640 L700 -50" opacity=".35" />
            </g>
            <g transform="translate(1420 800) rotate(-40)">
              <path d="M14 -150 V150" stroke="rgba(0,0,0,.25)" strokeWidth="18" />
              <rect x="-5" y="-150" width="10" height="300" fill="#0B1120" />
              <path d="M0 -150 V150" stroke="rgba(255,255,255,.9)" strokeWidth="4" />
            </g>
            <rect width="1600" height="900" fill="url(#how-grain)" opacity=".18" />
            <defs>
              <pattern id="how-grain" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.8" fill="#fff" />
                <circle cx="4" cy="4" r="0.6" fill="#000" />
              </pattern>
            </defs>
          </svg>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
        </div>

        <h1 className="sr-only">{left} {right}</h1>
        <span ref={l} aria-hidden="true" className={word}>{left}</span>
        <span ref={r} aria-hidden="true" className={word}>{right}</span>

        <div ref={racket} className="absolute left-1/2 top-[38%] w-[min(clamp(6rem,30vw,9rem),15vh)] md:w-[min(clamp(7.5rem,16vw,13.5rem),21vh)] will-change-transform" style={{ transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }}>
          <PadelRacket className="w-full h-auto drop-shadow-[0_28px_30px_rgba(0,0,0,.45)]" />
        </div>
        <div ref={flash} aria-hidden="true" className="absolute left-1/2 top-[31%] md:top-[29%] w-40 h-40 rounded-full opacity-0 pointer-events-none bg-[radial-gradient(circle,rgba(220,250,255,.95),rgba(14,165,233,.35)_40%,transparent_70%)]" />
        <div ref={ball} className="absolute left-1/2 top-[31%] md:top-[29%] w-10 md:w-12 opacity-0 will-change-transform drop-shadow-[0_14px_14px_rgba(0,0,0,.35)]">
          <PadelBall className="w-full h-auto" />
        </div>

        {children && (
          <div ref={text} className="absolute left-1/2 bottom-[5%] md:bottom-[7%] w-[min(92vw,46rem)] text-center text-white" style={{ opacity: 0 }}>
            {children}
          </div>
        )}
      </div>
    </Tag>
  );
}
