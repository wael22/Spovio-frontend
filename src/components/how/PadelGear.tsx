/** Raquette et balle de padel dessinées en SVG (détaillées, aux couleurs Spovio). */

// Forme de la tête : goutte de padel (haut large et plat, se resserre vers la gorge)
const HEAD = "M100 6 C150 6 190 28 192 80 C194 130 168 174 130 202 C120 209 109 213 100 213 C91 213 80 209 70 202 C32 174 6 130 8 80 C10 28 50 6 100 6 Z";
const FACE = "M100 16 C145 16 180 35 182 80 C184 125 160 165 126 191 C117 198 108 202 100 202 C92 202 83 198 74 191 C40 165 16 125 18 80 C20 35 55 16 100 16 Z";
// Gorge : deux bras qui rejoignent le manche, avec l'ouverture triangulaire au centre
const THROAT = "M58 186 C 70 214 82 236 84 262 L116 262 C118 236 130 214 142 186 C 128 200 114 207 100 208 C 86 207 72 200 58 186 Z";
const THROAT_HOLE = "M80 219 C 92 223 108 223 120 219 C 112 231 106 242 104 252 L96 252 C 94 242 88 231 80 219 Z";

// Trous du tamis (calculés pour rester dans la goutte, sans toucher la marque en bas)
const HOLES: { x: number; y: number; r: number }[] = [
  { x: 52.5, y: 42, r: 5.2 },
  { x: 71.5, y: 42, r: 5.2 },
  { x: 90.5, y: 42, r: 5.2 },
  { x: 109.5, y: 42, r: 5.2 },
  { x: 128.5, y: 42, r: 5.2 },
  { x: 147.5, y: 42, r: 5.2 },
  { x: 43.0, y: 59, r: 5.15 },
  { x: 62.0, y: 59, r: 5.15 },
  { x: 81.0, y: 59, r: 5.15 },
  { x: 100.0, y: 59, r: 5.15 },
  { x: 119.0, y: 59, r: 5.15 },
  { x: 138.0, y: 59, r: 5.15 },
  { x: 157.0, y: 59, r: 5.15 },
  { x: 33.5, y: 76, r: 5.1 },
  { x: 52.5, y: 76, r: 5.1 },
  { x: 71.5, y: 76, r: 5.1 },
  { x: 90.5, y: 76, r: 5.1 },
  { x: 109.5, y: 76, r: 5.1 },
  { x: 128.5, y: 76, r: 5.1 },
  { x: 147.5, y: 76, r: 5.1 },
  { x: 166.5, y: 76, r: 5.1 },
  { x: 43.0, y: 93, r: 5.05 },
  { x: 62.0, y: 93, r: 5.05 },
  { x: 81.0, y: 93, r: 5.05 },
  { x: 100.0, y: 93, r: 5.05 },
  { x: 119.0, y: 93, r: 5.05 },
  { x: 138.0, y: 93, r: 5.05 },
  { x: 157.0, y: 93, r: 5.05 },
  { x: 33.5, y: 110, r: 5.0 },
  { x: 52.5, y: 110, r: 5.0 },
  { x: 71.5, y: 110, r: 5.0 },
  { x: 90.5, y: 110, r: 5.0 },
  { x: 109.5, y: 110, r: 5.0 },
  { x: 128.5, y: 110, r: 5.0 },
  { x: 147.5, y: 110, r: 5.0 },
  { x: 166.5, y: 110, r: 5.0 },
  { x: 43.0, y: 127, r: 4.95 },
  { x: 62.0, y: 127, r: 4.95 },
  { x: 81.0, y: 127, r: 4.95 },
  { x: 100.0, y: 127, r: 4.95 },
  { x: 119.0, y: 127, r: 4.95 },
  { x: 138.0, y: 127, r: 4.95 },
  { x: 157.0, y: 127, r: 4.95 },
  { x: 52.5, y: 144, r: 4.9 },
  { x: 71.5, y: 144, r: 4.9 },
  { x: 90.5, y: 144, r: 4.9 },
  { x: 109.5, y: 144, r: 4.9 },
  { x: 128.5, y: 144, r: 4.9 },
  { x: 147.5, y: 144, r: 4.9 },
];

/** Raquette de padel réaliste aux couleurs Spovio (trous ajourés : on voit le fond à travers). */
export function PadelRacket({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 410" className={className} aria-hidden="true">
      <defs>
        {/* dégradé de la face : cyan Spovio en haut, bleu nuit en bas */}
        <linearGradient id="pr-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38BDF8" />
          <stop offset=".42" stopColor="#0284C7" />
          <stop offset=".7" stopColor="#0C2D52" />
          <stop offset="1" stopColor="#0A1428" />
        </linearGradient>
        <linearGradient id="pr-mint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6EE7B7" />
          <stop offset="1" stopColor="#10B981" stopOpacity=".2" />
        </linearGradient>
        {/* volume : lumière en haut à gauche, ombre sur les bords */}
        <radialGradient id="pr-light" cx="34%" cy="26%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".4" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".35" />
        </radialGradient>
        <linearGradient id="pr-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#24324F" />
          <stop offset=".45" stopColor="#0E1628" />
          <stop offset="1" stopColor="#03060C" />
        </linearGradient>
        <linearGradient id="pr-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        {/* surgrip noir enroulé */}
        <pattern id="pr-grip" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
          <rect width="10" height="10" fill="#1A1E27" />
          <rect width="10" height="1.3" fill="#363C4A" />
          <rect y="1.3" width="10" height=".6" fill="#05070A" />
        </pattern>
        <linearGradient id="pr-round" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".5" />
          <stop offset=".32" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        {/* trous et ouverture de la gorge découpés (transparents) */}
        <mask id="pr-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="410">
          <rect width="200" height="410" fill="#fff" />
          {HOLES.map((h, i) => <circle key={i} cx={h.x} cy={h.y} r={h.r} fill="#000" />)}
          <path d={THROAT_HOLE} fill="#000" />
        </mask>
        <clipPath id="pr-faceclip"><path d={FACE} /></clipPath>
      </defs>

      {/* dragonne (cordon) */}
      <path d="M104 396 C 124 404 150 402 168 392 C 178 386 176 376 166 378 C 150 382 128 392 106 390" fill="none" stroke="#0A0C10" strokeWidth="3.2" strokeLinecap="round" />

      {/* manche */}
      <rect x="84" y="258" width="32" height="128" rx="9" fill="url(#pr-grip)" />
      <rect x="84" y="258" width="32" height="128" rx="9" fill="url(#pr-round)" />
      <path d="M80 380 h40 v7 a9 9 0 0 1 -9 9 h-22 a9 9 0 0 1 -9 -9 Z" fill="#0A0C10" />
      <rect x="80" y="380" width="40" height="2" fill="#0EA5E9" opacity=".85" />

      <g mask="url(#pr-cut)">
        {/* gorge */}
        <path d={THROAT} fill="url(#pr-frame)" />
        <path d={THROAT} fill="url(#pr-light)" opacity=".6" />
        <path d={THROAT} fill="none" stroke="#3B5A86" strokeOpacity=".7" strokeWidth="1.2" />

        {/* cadre */}
        <path d={HEAD} fill="url(#pr-frame)" />

        {/* face */}
        <g clipPath="url(#pr-faceclip)">
          <rect width="200" height="220" fill="url(#pr-face)" />
          {/* graphisme Spovio : deux vagues qui traversent la face */}
          <path d="M0 140 C 50 100 110 160 200 86 L200 100 C 112 174 52 118 0 158 Z" fill="#0EA5E9" opacity=".9" />
          <path d="M0 162 C 56 126 116 182 200 114 L200 122 C 118 190 58 136 0 170 Z" fill="url(#pr-mint)" />
          <path d="M0 60 C 30 70 40 110 20 160 L0 170 Z" fill="url(#pr-mint)" opacity=".55" />
          {/* marque */}
          <text x="100" y="31" textAnchor="middle" fontFamily="Orbitron, Inter, sans-serif" fontStyle="italic" fontWeight="600" fontSize="7" letterSpacing="3" fill="#0B1120" opacity=".65">MYSMASH</text>
          <text x="100" y="174" textAnchor="middle" fontFamily="Orbitron, Inter, sans-serif" fontWeight="900" fontSize="15" letterSpacing="2" fill="#7DD3FC">SPOVIO</text>
          <rect width="200" height="220" fill="url(#pr-light)" />
        </g>
        {/* liseré extérieur (visible sur fond sombre) */}
        <path d={HEAD} fill="none" stroke="#3B5A86" strokeOpacity=".9" strokeWidth="1.4" />
        {/* bord intérieur du cadre */}
        <path d={FACE} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="2.5" />
        {/* reflet sur le haut du cadre */}
        <path d="M42 26 C 68 10 132 10 158 26" fill="none" stroke="url(#pr-shine)" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* épaisseur des trous : petit bord sombre en haut de chaque trou */}
      {HOLES.map((h, i) => (
        <path key={i} d={`M${h.x - h.r} ${h.y} A ${h.r} ${h.r} 0 0 1 ${h.x + h.r} ${h.y}`} fill="none" stroke="#04101F" strokeOpacity=".55" strokeWidth="1.1" />
      ))}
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
export function MiniRacket({ className = "", rim = "#0EA5E9" }: { className?: string; rim?: string }) {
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
