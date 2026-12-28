/** Raquette et balle de padel dessinées en SVG (détaillées, aux couleurs Spovio). */

// Forme de la tête (goutte arrondie, comme une raquette de padel)
const HEAD = "M100 16 C155 16 184 56 184 108 C184 160 152 208 100 214 C48 208 16 160 16 108 C16 56 45 16 100 16 Z";
const FACE = "M100 28 C148 28 172 62 172 108 C172 152 145 194 100 200 C55 194 28 152 28 108 C28 62 52 28 100 28 Z";

// Trous du tamis : rangées décalées, seulement à l'intérieur de la face, sans toucher le logo
const HOLES: { x: number; y: number; r: number }[] = [];
for (let row = 0; row < 10; row++) {
  const y = 46 + row * 16.5;
  const n = row % 2 ? 8 : 9;
  for (let i = 0; i < n; i++) {
    const x = 100 + (i - (n - 1) / 2) * 15.5;
    const dx = (x - 100) / 66, dy = (y - 112) / 84;
    if (dx * dx + dy * dy < 0.8 && !(y > 100 && y < 132)) HOLES.push({ x, y, r: 3.4 + 0.5 * (1 - Math.hypot(dx, dy)) });
  }
}

export function PadelRacket({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 410" className={className} aria-hidden="true">
      <defs>
        {/* surface rugueuse (sablée) du tamis */}
        <filter id="pg-sand" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="7" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <pattern id="pg-carbon" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#121A2E" />
          <rect width="3" height="3" fill="#1B2540" />
          <rect x="3" y="3" width="3" height="3" fill="#1B2540" />
        </pattern>
        {/* éclairage bombé de la face */}
        <radialGradient id="pg-light" cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".32" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".45" />
        </radialGradient>
        {/* cadre biseauté */}
        <linearGradient id="pg-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3A4868" />
          <stop offset=".4" stopColor="#141C30" />
          <stop offset="1" stopColor="#05080F" />
        </linearGradient>
        <linearGradient id="pg-edge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7DEBFF" />
          <stop offset=".5" stopColor="#00D4FF" />
          <stop offset="1" stopColor="#00799A" />
        </linearGradient>
        <linearGradient id="pg-swoosh" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#00D4FF" stopOpacity="0" />
          <stop offset=".4" stopColor="#00D4FF" stopOpacity=".9" />
          <stop offset="1" stopColor="#7DEBFF" />
        </linearGradient>
        <radialGradient id="pg-hole" cx="50%" cy="30%" r="65%">
          <stop offset="0" stopColor="#000" />
          <stop offset=".7" stopColor="#02040A" />
          <stop offset="1" stopColor="#1A2338" />
        </radialGradient>
        {/* grip : surgrip blanc enroulé, perforé */}
        <pattern id="pg-grip" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)">
          <rect width="12" height="12" fill="#EEF2F7" />
          <rect width="12" height="1.6" fill="#B8C2D2" />
          <circle cx="3" cy="6" r=".8" fill="#C9D1DE" />
          <circle cx="9" cy="6" r=".8" fill="#C9D1DE" />
        </pattern>
        <linearGradient id="pg-round" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".35" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".4" />
        </linearGradient>
        <clipPath id="pg-face"><path d={FACE} /></clipPath>
      </defs>

      {/* dragonne */}
      <path d="M100 398 C 66 404 52 380 66 366 C 78 354 96 360 100 372" fill="none" stroke="#0B1120" strokeWidth="5" strokeLinecap="round" />
      <path d="M100 398 C 66 404 52 380 66 366 C 78 354 96 360 100 372" fill="none" stroke="#00D4FF" strokeWidth="2" strokeLinecap="round" />

      {/* manche */}
      <rect x="83" y="250" width="34" height="132" rx="10" fill="url(#pg-grip)" />
      <rect x="83" y="250" width="34" height="132" rx="10" fill="url(#pg-round)" />
      <rect x="80" y="246" width="40" height="14" rx="5" fill="#0B1120" />
      <rect x="80" y="252" width="40" height="2" fill="#00D4FF" opacity=".8" />
      <path d="M79 376 h42 v10 a8 8 0 0 1 -8 8 h-26 a8 8 0 0 1 -8 -8 Z" fill="#0B1120" />
      <rect x="79" y="379" width="42" height="2.5" fill="#00D4FF" />

      {/* gorge : deux bras pleins et l'ouverture centrale */}
      <path d="M52 186 C 64 214 80 232 84 250 L116 250 C120 232 136 214 148 186 C 132 200 116 207 100 208 C 84 207 68 200 52 186 Z" fill="url(#pg-carbon)" />
      <path d="M52 186 C 64 214 80 232 84 250 L116 250 C120 232 136 214 148 186 C 132 200 116 207 100 208 C 84 207 68 200 52 186 Z" fill="url(#pg-light)" />
      <path d="M100 214 C 92 224 89 234 90 242 L110 242 C111 234 108 224 100 214 Z" fill="#02040A" />
      <path d="M52 186 C 64 214 80 232 84 250 M148 186 C 136 214 120 232 116 250" fill="none" stroke="url(#pg-edge)" strokeWidth="2" />

      {/* cadre : épaisseur, biseau et liseré */}
      <path d={HEAD} fill="url(#pg-frame)" />
      <path d={HEAD} fill="none" stroke="url(#pg-edge)" strokeWidth="2.5" />
      <path d={HEAD} fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1" transform="translate(-1 -1)" />

      {/* protection transparente en haut du cadre */}
      <path d="M36 58 C 56 22 144 22 164 58" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="10" strokeLinecap="round" />
      <path d="M38 56 C 58 24 142 24 162 56" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" strokeLinecap="round" />

      {/* tamis */}
      <g clipPath="url(#pg-face)">
        <rect width="200" height="220" fill="url(#pg-carbon)" />
        {/* graphisme */}
        <path d="M10 170 C 70 120 120 200 190 120 L190 220 L10 220 Z" fill="#00D4FF" opacity=".14" />
        <path d="M14 162 C 70 116 126 196 186 116" fill="none" stroke="url(#pg-swoosh)" strokeWidth="5" strokeLinecap="round" />
        <path d="M20 176 C 72 136 124 206 182 134" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
        {HOLES.map((h, i) => (
          <g key={i}>
            <circle cx={h.x} cy={h.y} r={h.r} fill="url(#pg-hole)" />
            <path d={`M${h.x - h.r * 0.8} ${h.y + h.r * 0.45} A ${h.r} ${h.r} 0 0 0 ${h.x + h.r * 0.8} ${h.y + h.r * 0.45}`} fill="none" stroke="#8FA3C8" strokeWidth=".7" opacity=".8" />
          </g>
        ))}
        {/* marque */}
        <text x="100" y="124" textAnchor="middle" fontFamily="Archivo, Inter, sans-serif" fontWeight="900" fontStyle="italic" fontSize="27" letterSpacing="1.5" fill="#fff">SPOVIO</text>
        <rect x="56" y="130" width="88" height="2.5" rx="1.2" fill="#00D4FF" />
        <rect width="200" height="220" fill="#fff" filter="url(#pg-sand)" />
        <rect width="200" height="220" fill="url(#pg-light)" />
      </g>
      {/* ombre intérieure du cadre sur le tamis */}
      <path d={FACE} fill="none" stroke="#000" strokeOpacity=".55" strokeWidth="4" />
    </svg>
  );
}

export function PadelBall({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="pb-body" cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#F6FFA8" />
          <stop offset=".45" stopColor="#D8EA3A" />
          <stop offset=".85" stopColor="#97AA1E" />
          <stop offset="1" stopColor="#5E6C12" />
        </radialGradient>
        {/* feutre */}
        <filter id="pb-felt" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .8  0 0 0 .35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id="pb-clip"><circle cx="50" cy="50" r="46" /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="46" fill="url(#pb-body)" />
      <circle cx="50" cy="50" r="46" fill="#fff" filter="url(#pb-felt)" />
      <g clipPath="url(#pb-clip)" fill="none" strokeLinecap="round">
        <path d="M14 18 C 44 34 44 66 14 84" stroke="#FBFFF0" strokeWidth="4.5" />
        <path d="M86 16 C 56 34 56 66 86 86" stroke="#FBFFF0" strokeWidth="4.5" />
        <path d="M14 18 C 44 34 44 66 14 84" stroke="#B9C77A" strokeWidth="1" strokeDasharray="1.5 3" />
        <path d="M86 16 C 56 34 56 66 86 86" stroke="#B9C77A" strokeWidth="1" strokeDasharray="1.5 3" />
      </g>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="5" />
      <ellipse cx="35" cy="28" rx="13" ry="8" fill="#fff" opacity=".35" transform="rotate(-25 35 28)" />
    </svg>
  );
}

/** Petite raquette pour les boutons (lisible à 16–30 px). */
/** Couleur du cadre : réglable en CSS (--rk-head), pour rester visible sur fond clair ou sombre. */
const HEAD_COLOR = "var(--rk-head, #0B1120)";

/** Petite raquette pour les boutons (lisible à 16–30 px). */
export function MiniRacket({ className = "", rim = "#00D4FF" }: { className?: string; rim?: string }) {
  return (
    <svg viewBox="0 0 40 72" className={className} aria-hidden="true">
      <rect x="16" y="44" width="8" height="26" rx="3" fill="#F4F6FA" strokeWidth="2" style={{ stroke: HEAD_COLOR }} />
      <path d="M16 52 l8 -4 M16 58 l8 -4 M16 64 l8 -4" stroke="#B8C2D2" strokeWidth="1.2" />
      <path d="M9 34 C 13 41 16 43 16 46 L24 46 C24 43 27 41 31 34 Z" style={{ fill: HEAD_COLOR }} />
      <ellipse cx="20" cy="20" rx="17" ry="19" stroke={rim} strokeWidth="2.5" style={{ fill: HEAD_COLOR }} />
      <g fill={rim} opacity=".55">
        <circle cx="14" cy="12" r="1.6" /><circle cx="20" cy="10" r="1.6" /><circle cx="26" cy="12" r="1.6" />
        <circle cx="11" cy="19" r="1.6" /><circle cx="17" cy="18" r="1.6" /><circle cx="23" cy="18" r="1.6" /><circle cx="29" cy="19" r="1.6" />
        <circle cx="14" cy="26" r="1.6" /><circle cx="20" cy="27" r="1.6" /><circle cx="26" cy="26" r="1.6" />
      </g>
      <ellipse cx="14" cy="12" rx="6" ry="4" fill="#fff" opacity=".18" transform="rotate(-30 14 12)" />
    </svg>
  );
}
