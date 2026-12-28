import { useEffect, useRef } from "react";

/** Un point de la trajectoire : t en secondes, x/y/r en pixels de la photo d'origine. */
export type ShotKey = { t: number; x: number; y: number; r: number; arc?: number; hit?: "racket" | "ground" };
export type Shot = { keys: ShotKey[]; loop: number };

interface Props {
  src: string;
  alt: string;
  /** taille de référence de la photo, qui sert de repère aux coordonnées */
  width: number;
  height: number;
  shot: Shot;
  lights: { x: number; y: number; r: number }[];
  playing: boolean;
  eager?: boolean;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

function ballAt({ keys }: Shot, t: number) {
  if (t < keys[0].t || t >= keys[keys.length - 1].t) return null;
  const i = keys.findIndex((k, n) => t >= k.t && t < keys[n + 1].t);
  const a = keys[i], b = keys[i + 1];
  const k = (t - a.t) / (b.t - a.t);
  return {
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k) - 4 * (a.arc ?? 0) * k * (1 - k),
    r: a.r * Math.pow(b.r / a.r, k),
  };
}

/** Photo animée : une balle traverse l'image et frappe la raquette, au ralenti à l'impact. */
export function PhotoShot({ src, alt, width, height, shot, lights, playing, eager }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = stage.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;
    const hit = shot.keys.find((k) => k.hit === "racket") ?? shot.keys[0];
    let scale = 1;

    const drawBall = (x: number, y: number, r: number, spin: number) => {
      ctx.save();
      ctx.translate(x, y);
      const g = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r);
      g.addColorStop(0, "#F4FF9A"); g.addColorStop(0.45, "#D3E438"); g.addColorStop(0.85, "#8C9E1C"); g.addColorStop(1, "#5C6B14");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.clip();
      ctx.rotate(spin);
      ctx.strokeStyle = "rgba(250,255,225,.85)"; ctx.lineWidth = r * 0.13;
      ctx.beginPath(); ctx.arc(-r * 1.2, 0, r * 0.95, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 1.2, 0, r * 0.95, 0, 7); ctx.stroke();
      ctx.restore();
    };

    const burst = (k: ShotKey, age: number, seed: number) => {
      const racket = k.hit === "racket";
      const life = racket ? 0.75 : 0.5;
      if (age < 0 || age > life) return;
      const fade = 1 - age / life;
      if (racket) {
        const R = k.r * 5.5;
        const g = ctx.createRadialGradient(k.x, k.y, 0, k.x, k.y, R);
        const a = Math.max(0, 1 - age / 0.22);
        g.addColorStop(0, `rgba(190,245,255,${0.75 * a})`); g.addColorStop(0.4, `rgba(14,165,233,${0.28 * a})`); g.addColorStop(1, "rgba(14,165,233,0)");
        ctx.fillStyle = g; ctx.fillRect(k.x - R, k.y - R, R * 2, R * 2);
        ctx.strokeStyle = `rgba(14,165,233,${0.8 * fade * fade})`;
        ctx.lineWidth = 3 * fade;
        ctx.beginPath(); ctx.arc(k.x, k.y, k.r * (1.4 + age * 9), 0, 7); ctx.stroke();
      }
      const n = racket ? 34 : 16;
      for (let i = 0; i < n; i++) {
        const an = racket ? noise(i + seed) * Math.PI * 2 : -Math.PI * (0.1 + 0.8 * noise(i + seed));
        const v = (racket ? 90 + 330 * noise(i * 3 + seed) : 50 + 130 * noise(i * 3 + seed)) * (k.r / 24);
        const d = v * (1 - Math.exp(-3.2 * age)) / 3.2;
        ctx.fillStyle = racket && i % 3 ? `rgba(150,235,255,${fade})` : `rgba(230,238,200,${0.8 * fade})`;
        ctx.beginPath();
        ctx.arc(k.x + Math.cos(an) * d, k.y + Math.sin(an) * d + 160 * age * age, (0.8 + 2 * noise(i * 7)) * (k.r / 24), 0, 7);
        ctx.fill();
      }
    };

    const draw = (total: number) => {
      const t = total % shot.loop;
      const sinceHit = t - hit.t;
      const pulse = sinceHit >= 0 ? Math.exp(-sinceHit * 3) : 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      // projecteurs
      ctx.globalCompositeOperation = "lighter";
      lights.forEach((l, i) => {
        const a = 0.34 + 0.07 * Math.sin(total * 1.7 + i * 2) + 0.35 * pulse;
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, `rgba(150,235,255,${a})`); g.addColorStop(0.25, `rgba(0,190,235,${a * 0.35})`); g.addColorStop(1, "rgba(0,190,235,0)");
        ctx.fillStyle = g; ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      });
      // poussière en suspension dans la lumière
      for (let i = 0; i < 36; i++) {
        const x = ((noise(i) * 1.1 + total * 0.006 * (0.4 + noise(i + 9))) % 1.1) * width;
        const y = height * (1 - ((noise(i + 40) + total * 0.012 * (0.5 + noise(i + 5))) % 1));
        ctx.fillStyle = `rgba(170,230,255,${0.1 + 0.2 * Math.abs(Math.sin(total * 0.8 + i))})`;
        ctx.beginPath(); ctx.arc(x, y, 0.7 + 1.3 * noise(i + 70), 0, 7); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      const b = ballAt(shot, t);
      const ground = shot.keys.find((k) => k.hit === "ground");
      if (b && ground && t < hit.t) {
        const h = Math.max(0, ground.y - b.y);
        const s = 1 + h / 160;
        ctx.fillStyle = `rgba(0,0,0,${0.5 / (s * s)})`;
        ctx.beginPath(); ctx.ellipse(b.x, ground.y + b.r, b.r * 1.1 * s, b.r * 0.32 * s, 0, 0, 7); ctx.fill();
      }
      shot.keys.forEach((k, i) => k.hit && burst(k, t - k.t, i * 50));
      if (b) {
        for (let i = 14; i > 0; i--) {
          const q = ballAt(shot, t - i * 0.009);
          if (!q) continue;
          ctx.fillStyle = `rgba(211,228,56,${0.13 * (1 - i / 15)})`;
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1 - i / 30), 0, 7); ctx.fill();
        }
        drawBall(b.x, b.y, b.r, t < hit.t ? t * 2 : hit.t * 2 + (t - hit.t) * 14);
      }
      // léger mouvement de caméra, avec une secousse à l'impact
      const zoom = 1.025 + 0.02 * Math.sin(total * 0.32) + 0.012 * pulse;
      box.style.transform = `scale(${zoom})`;
    };

    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = canvas.offsetWidth;
      if (!w) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round((w * dpr * height) / width);
      scale = canvas.width / width;
      draw(clock.current);
    };

    if (!clock.current) clock.current = playing ? 0 : hit.t - 0.12;
    let raf = 0, last = 0, visible = true;
    const start = () => { if (playing && visible && !raf) raf = requestAnimationFrame(tick); };
    const tick = (now: number) => {
      raf = 0;
      if (last) {
        const near = Math.abs((clock.current % shot.loop) - hit.t);
        const speed = near < 0.16 ? 0.22 + 0.78 * (near / 0.16) : 1; // ralenti autour de la frappe
        clock.current += Math.min(0.05, (now - last) / 1000) * speed;
      }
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
  }, [playing, shot, lights, width, height]);

  return (
    <div ref={stage} className="absolute inset-0" style={{ transformOrigin: "60% 60%" }}>
      <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 w-full h-full" />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />
    </div>
  );
}
