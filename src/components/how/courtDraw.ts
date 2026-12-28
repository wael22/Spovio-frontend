/** Terrain de padel vu du dessus, dans un repère de 1000 x 600 (le terrain : 800 x 400, soit 20 m x 10 m). */
export const COURT_W = 1000, COURT_H = 600;
export const C = { x0: 100, x1: 900, y0: 100, y1: 500 };
export const NET = 500, SERVICE = 278;

export function drawCourt(ctx: CanvasRenderingContext2D) {
  // gazon
  ctx.fillStyle = "hsl(205 60% 14%)";
  ctx.fillRect(C.x0, C.y0, C.x1 - C.x0, C.y1 - C.y0);
  ctx.fillStyle = "hsl(205 60% 16%)";
  for (let i = 0; i < 8; i++) if (i % 2) ctx.fillRect(C.x0 + i * 100, C.y0, 100, C.y1 - C.y0);
  // lignes
  ctx.strokeStyle = "rgba(255,255,255,.75)";
  ctx.lineWidth = 3;
  ctx.strokeRect(C.x0, C.y0, C.x1 - C.x0, C.y1 - C.y0);
  ctx.beginPath();
  ctx.moveTo(NET - SERVICE, C.y0); ctx.lineTo(NET - SERVICE, C.y1);
  ctx.moveTo(NET + SERVICE, C.y0); ctx.lineTo(NET + SERVICE, C.y1);
  ctx.moveTo(NET - SERVICE, 300); ctx.lineTo(NET + SERVICE, 300);
  ctx.stroke();
  // vitres du fond et des côtés
  ctx.strokeStyle = "rgba(14,165,233,.35)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(C.x0 + 160, C.y0 - 8); ctx.lineTo(C.x0 - 8, C.y0 - 8); ctx.lineTo(C.x0 - 8, C.y1 + 8); ctx.lineTo(C.x0 + 160, C.y1 + 8);
  ctx.moveTo(C.x1 - 160, C.y0 - 8); ctx.lineTo(C.x1 + 8, C.y0 - 8); ctx.lineTo(C.x1 + 8, C.y1 + 8); ctx.lineTo(C.x1 - 160, C.y1 + 8);
  ctx.stroke();
  // filet
  ctx.strokeStyle = "#0EA5E9";
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.moveTo(NET, C.y0 - 20); ctx.lineTo(NET, C.y1 + 20); ctx.stroke();
  ctx.setLineDash([]);
}
