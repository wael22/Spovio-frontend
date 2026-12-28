import { useEffect, useRef } from "react";
import { drawCourt, COURT_W as W, COURT_H as H } from "./courtDraw";

/**
 * Analyse d'un match : suivi des joueurs (traînées), carte de chaleur qui se remplit,
 * trajectoires de la balle avec leur vitesse.
 */
const PLAYERS = [
  { cx: 260, cy: 360, ax: 95, ay: 70, w1: 0.9, w2: 1.3, p: 0, q: 1, team: 0 },
  { cx: 260, cy: 230, ax: 90, ay: 65, w1: 1.1, w2: 0.8, p: 2, q: 0, team: 0 },
  { cx: 740, cy: 240, ax: 95, ay: 70, w1: 0.8, w2: 1.2, p: 1, q: 3, team: 1 },
  { cx: 740, cy: 370, ax: 90, ay: 65, w1: 1.2, w2: 0.9, p: 3, q: 2, team: 1 },
];
const SHOT = 1.6;      // durée d'un coup
const CYCLE = 16;      // la carte de chaleur repart de zéro
const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

const pos = (i: number, t: number) => {
  const p = PLAYERS[i];
  return { x: p.cx + p.ax * Math.sin(p.w1 * t + p.p), y: p.cy + p.ay * Math.sin(p.w2 * t + p.q) };
};
// coup n : vers un joueur de l'autre équipe ; il part du joueur qui a reçu le coup précédent
const target = (n: number) => (n % 2 ? 0 : 2) + (noise(n + 7) > 0.5 ? 1 : 0);
const shotOf = (n: number) => {
  const from = n > 0 ? target(n - 1) : 0;
  return { from, to: target(n), back: n % 2 === 1, speed: Math.round(58 + 50 * noise(n + 3)) };
};

export type Stats = { distance: number; top: number; shots: number };

export function AnalysisShot({ playing, label, onStats }: { playing: boolean; label: string; onStats?: (s: Stats) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(6);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const heat = document.createElement("canvas");
    heat.width = W / 2; heat.height = H / 2;
    const hctx = heat.getContext("2d")!;
    let scale = 1, heatFrom = 0, lastStats = 0;

    const addHeat = (t: number) => {
      PLAYERS.forEach((_, i) => {
        const { x, y } = pos(i, t);
        const g = hctx.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, 28);
        g.addColorStop(0, "rgba(14,165,233,0.05)"); g.addColorStop(1, "rgba(14,165,233,0)");
        hctx.fillStyle = g;
        hctx.fillRect(x / 2 - 28, y / 2 - 28, 56, 56);
      });
    };
    // remplit la carte de chaleur jusqu'à l'instant t (début de cycle -> t)
    const rebuild = (t: number) => {
      hctx.clearRect(0, 0, heat.width, heat.height);
      heatFrom = Math.floor(t / CYCLE) * CYCLE;
      for (let s = heatFrom; s < t; s += 0.05) addHeat(s);
    };

    const draw = (t: number, dt: number) => {
      if (Math.floor(t / CYCLE) * CYCLE !== heatFrom) rebuild(t);
      else if (dt > 0) for (let s = t - dt; s < t; s += 0.05) addHeat(s);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawCourt(ctx);

      // carte de chaleur (s'efface doucement en fin de cycle)
      const age = t - heatFrom;
      ctx.globalAlpha = age > CYCLE - 1.5 ? (CYCLE - age) / 1.5 : 1;
      ctx.globalCompositeOperation = "lighter";
      ctx.drawImage(heat, 0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // trajectoires : le coup en cours, et le précédent qui s'efface
      const n = Math.floor(t / SHOT), k = (t % SHOT) / SHOT;
      [n - 1, n].forEach((m) => {
        if (m < 0) return;
        const s = shotOf(m), a = pos(s.from, m * SHOT), b = pos(s.to, (m + 1) * SHOT);
        const done = m < n ? 1 : k;
        const fade = m < n ? 1 - k : 1;
        const lift = 90 + 40 * noise(m + 11);
        // aller en jaune, retour (de l'autre équipe) en rouge
        ctx.strokeStyle = s.back ? `rgba(255,77,77,${0.9 * fade})` : `rgba(211,228,56,${0.85 * fade})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        for (let i = 0; i <= 30 * done; i++) {
          const u = i / 30;
          const x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u - 4 * lift * u * (1 - u);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (m === n) {
          const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - 4 * lift * k * (1 - k);
          ctx.fillStyle = "#D3E438";
          ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
        }
        // étiquette de vitesse au sommet de la trajectoire
        if (done > 0.5) {
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - lift;
          ctx.globalAlpha = fade;
          ctx.fillStyle = "rgba(6,10,20,.85)";
          ctx.beginPath(); ctx.roundRect(mx - 46, my - 34, 92, 28, 8); ctx.fill();
          ctx.fillStyle = s.back ? "#FF6B6B" : "#D3E438";
          ctx.font = "600 17px Orbitron, Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${s.speed} km/h`, mx, my - 14);
          ctx.globalAlpha = 1;
        }
      });

      // joueurs suivis : traînée + cadre de détection
      PLAYERS.forEach((p, i) => {
        ctx.strokeStyle = p.team ? "rgba(255,255,255,.55)" : "rgba(14,165,233,.75)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let j = 0; j <= 40; j++) {
          const q = pos(i, t - j * 0.04);
          if (j) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
        }
        ctx.stroke();
        const { x, y } = pos(i, t);
        ctx.fillStyle = p.team ? "#FFFFFF" : "#0EA5E9";
        ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill();
        // cadre de détection aux coins
        ctx.strokeStyle = p.team ? "#FFFFFF" : "#0EA5E9";
        ctx.lineWidth = 2.5;
        const r = 24, c = 8;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(x + sx * r, y + sy * (r - c)); ctx.lineTo(x + sx * r, y + sy * r); ctx.lineTo(x + sx * (r - c), y + sy * r);
          ctx.stroke();
        });
      });

      // chiffres affichés sous le terrain (mis à jour 4 fois par seconde)
      if (onStats && (t - lastStats > 0.25 || t < lastStats)) {
        lastStats = t;
        const shots = Math.floor(t / SHOT);
        let top = 0;
        for (let m = Math.max(0, shots - 40); m <= shots; m++) top = Math.max(top, shotOf(m).speed);
        onStats({ distance: 0.35 + t * 0.0042, top, shots: 40 + shots });
      }
    };

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = canvas.offsetWidth;
      if (!w) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round((w * dpr * H) / W);
      scale = canvas.width / W;
      draw(clock.current, 0);
    };

    rebuild(clock.current);
    let raf = 0, last = 0, visible = true;
    const start = () => { if (playing && visible && !raf) raf = requestAnimationFrame(tick); };
    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      clock.current += dt;
      last = now;
      draw(clock.current, dt);
      start();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = 0; start(); });
    io.observe(canvas);
    resize();
    start();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [playing, onStats]);

  return <canvas ref={ref} role="img" aria-label={label} className="block w-full h-auto" style={{ aspectRatio: `${W} / ${H}` }} />;
}
