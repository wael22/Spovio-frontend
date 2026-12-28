import { useEffect, useRef } from "react";
import { drawCourt, COURT_W as W, COURT_H as H } from "./courtDraw";

/**
 * Terrain de padel vu du dessus : un échange entre deux équipes, la balle rebondit,
 * les caméras aux deux bouts du terrain filment. Dessiné dans un canvas (repère 1000 x 600).
 */

type Key = { t: number; x: number; y: number; z: number; arc: number; hit?: number; bounce?: boolean };
// hit = joueur qui frappe (0..3). arc = hauteur ajoutée au milieu du vol suivant.
const KEYS: Key[] = [
  { t: 0, x: 190, y: 380, z: 24, arc: 95, hit: 0 },
  { t: 1.0, x: 640, y: 210, z: 0, arc: 38, bounce: true },
  { t: 1.45, x: 805, y: 180, z: 26, arc: 100, hit: 2 },
  { t: 2.45, x: 340, y: 320, z: 0, arc: 38, bounce: true },
  { t: 2.9, x: 185, y: 245, z: 24, arc: 95, hit: 1 },
  { t: 3.9, x: 650, y: 385, z: 0, arc: 38, bounce: true },
  { t: 4.35, x: 815, y: 420, z: 26, arc: 100, hit: 3 },
  { t: 5.35, x: 355, y: 205, z: 0, arc: 38, bounce: true },
  { t: 5.8, x: 190, y: 380, z: 24, arc: 95 },
];
const LOOP = 5.8;
const HOME = [{ x: 235, y: 370 }, { x: 235, y: 235 }, { x: 765, y: 235 }, { x: 765, y: 370 }];
const CAMS = [{ x: 52, y: 300, dir: 0 }, { x: 948, y: 300, dir: Math.PI }];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function ballAt(t: number) {
  const i = KEYS.findIndex((k, n) => n < KEYS.length - 1 && t >= k.t && t < KEYS[n + 1].t);
  const a = KEYS[Math.max(0, i)], b = KEYS[Math.max(0, i) + 1];
  const k = (t - a.t) / (b.t - a.t);
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k) + 4 * a.arc * k * (1 - k) };
}

export function CourtShot({ playing, label }: { playing: boolean; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(1.2);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let scale = 1;

    const cameras = (total: number) => {
      CAMS.forEach((c, i) => {
        // champ filmé
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.dir);
        const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 520);
        const a = 0.16 + 0.04 * Math.sin(total * 2 + i);
        g.addColorStop(0, `rgba(14,165,233,${a})`); g.addColorStop(1, "rgba(14,165,233,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 520, -0.42, 0.42); ctx.closePath(); ctx.fill();
        // boîtier
        ctx.fillStyle = "hsl(222 47% 9%)";
        ctx.strokeStyle = "#0EA5E9";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-26, -15, 34, 30, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(22, -14); ctx.lineTo(22, 14); ctx.lineTo(8, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        // voyant d'enregistrement
        const on = Math.sin(total * 4) > -0.3;
        ctx.fillStyle = on ? "#FF3B3B" : "rgba(255,59,59,.25)";
        ctx.beginPath(); ctx.arc(c.x + (i ? 8 : -8), c.y - 30, 5, 0, 7); ctx.fill();
      });
    };

    const players = (t: number) => {
      HOME.forEach((h, p) => {
        let x = h.x, y = h.y;
        KEYS.forEach((k) => {
          if (k.hit !== p) return;
          for (const kt of [k.t, k.t + LOOP, k.t - LOOP]) {
            const w = Math.exp(-((t - kt) ** 2) / 0.35); // le joueur va vers la balle, puis revient
            x += (k.x - h.x) * w * 0.85; y += (k.y - h.y) * w * 0.85;
          }
        });
        const team = p < 2;
        ctx.fillStyle = "rgba(0,0,0,.35)";
        ctx.beginPath(); ctx.ellipse(x + 4, y + 6, 17, 12, 0, 0, 7); ctx.fill();
        ctx.fillStyle = team ? "#0EA5E9" : "#FFFFFF";
        ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill();
        ctx.strokeStyle = "hsl(222 47% 6%)";
        ctx.lineWidth = 3;
        ctx.stroke();
      });
    };

    const effects = (t: number) => {
      KEYS.forEach((k) => {
        const age = ((t - k.t) % LOOP + LOOP) % LOOP;
        if (k.bounce && age < 0.6) {
          const f = 1 - age / 0.6;
          ctx.strokeStyle = `rgba(211,228,56,${0.8 * f})`;
          ctx.lineWidth = 3 * f;
          ctx.beginPath(); ctx.ellipse(k.x, k.y, 8 + age * 70, 5 + age * 45, 0, 0, 7); ctx.stroke();
        }
        if (k.hit !== undefined && age < 0.35) {
          const f = 1 - age / 0.35;
          const g = ctx.createRadialGradient(k.x, k.y - k.z, 0, k.x, k.y - k.z, 60);
          g.addColorStop(0, `rgba(190,245,255,${0.7 * f})`); g.addColorStop(1, "rgba(14,165,233,0)");
          ctx.fillStyle = g;
          ctx.fillRect(k.x - 60, k.y - k.z - 60, 120, 120);
        }
      });
    };

    const ball = (t: number) => {
      // traînée
      for (let i = 12; i > 0; i--) {
        const q = ballAt(((t - i * 0.018) % LOOP + LOOP) % LOOP);
        ctx.fillStyle = `rgba(211,228,56,${0.16 * (1 - i / 13)})`;
        ctx.beginPath(); ctx.arc(q.x, q.y - q.z, 9 * (1 - i / 26), 0, 7); ctx.fill();
      }
      const b = ballAt(t);
      // ombre au sol : plus petite et plus pâle quand la balle est haute
      const s = 1 + b.z / 140;
      ctx.fillStyle = `rgba(0,0,0,${0.45 / s})`;
      ctx.beginPath(); ctx.ellipse(b.x + b.z * 0.25, b.y + b.z * 0.1, 10 * s, 6 * s, 0, 0, 7); ctx.fill();
      const r = 10 + b.z / 30;
      const g = ctx.createRadialGradient(b.x - r * 0.35, b.y - b.z - r * 0.4, r * 0.1, b.x, b.y - b.z, r);
      g.addColorStop(0, "#F4FF9A"); g.addColorStop(0.5, "#D3E438"); g.addColorStop(1, "#6E7F18");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(b.x, b.y - b.z, r, 0, 7); ctx.fill();
    };

    const draw = (total: number) => {
      const t = total % LOOP;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawCourt(ctx);
      cameras(total);
      effects(t);
      players(t);
      ball(t);
    };

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = canvas.offsetWidth;
      if (!w) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round((w * dpr * H) / W);
      scale = canvas.width / W;
      draw(clock.current);
    };

    let raf = 0, last = 0, visible = true;
    const start = () => { if (playing && visible && !raf) raf = requestAnimationFrame(tick); };
    const tick = (now: number) => {
      raf = 0;
      if (last) clock.current += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(clock.current);
      start();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = 0; start(); });
    io.observe(canvas);
    resize();
    start();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [playing]);

  return <canvas ref={ref} role="img" aria-label={label} className="block w-full h-auto" style={{ aspectRatio: `${W} / ${H}` }} />;
}
