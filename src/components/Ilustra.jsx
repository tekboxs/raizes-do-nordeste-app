// Ilustrações em estilo xilogravura, desenhadas em SVG (sem foto: carrega instantâneo, pesa poucos bytes).

const FUNDOS = {
  tapiocas: '#e0a526',
  cuscuz: '#d9774f',
  pratos: '#5d86a8',
  bolos: '#7c9a5a',
  bebidas: '#c9a77a',
  juninos: '#b3432a',
}

const T = '#1e1a16'
const P = '#fbf6ea'

function Sol() {
  // raios de sol atrás do prato, marca da xilogravura nordestina
  const raios = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI * 2) / 16
    return <line key={i} x1={60 + Math.cos(a) * 34} y1={60 + Math.sin(a) * 34} x2={60 + Math.cos(a) * 58} y2={60 + Math.sin(a) * 58} />
  })
  return (
    <g stroke={T} strokeWidth="3" strokeLinecap="round" opacity="0.35">
      {raios}
    </g>
  )
}

const DESENHOS = {
  tapiocas: (
    <>
      <path d="M22 70 A38 38 0 0 1 98 70 Z" fill={P} stroke={T} strokeWidth="4" />
      <path d="M30 70 Q60 54 90 70" fill="none" stroke={T} strokeWidth="3" strokeDasharray="4 5" />
      <circle cx="46" cy="58" r="3" fill={T} />
      <circle cx="62" cy="48" r="3" fill={T} />
      <circle cx="76" cy="58" r="3" fill={T} />
      <rect x="18" y="70" width="84" height="8" rx="3" fill={T} />
    </>
  ),
  cuscuz: (
    <>
      <path d="M26 80 Q26 36 60 34 Q94 36 94 80 Z" fill="#f3d27a" stroke={T} strokeWidth="4" />
      <path d="M36 66 l6 -6 M50 56 l6 -6 M64 62 l6 -6 M78 70 l5 -5 M44 76 l5 -5 M68 48 l5 -5" stroke={T} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="60" cy="38" rx="12" ry="6" fill={P} stroke={T} strokeWidth="3" />
      <circle cx="60" cy="38" r="3.5" fill="#e0a526" stroke={T} strokeWidth="2" />
      <rect x="16" y="80" width="88" height="8" rx="3" fill={T} />
    </>
  ),
  pratos: (
    <>
      <path d="M18 56 H102 Q98 90 60 92 Q22 90 18 56 Z" fill={P} stroke={T} strokeWidth="4" />
      <path d="M28 56 Q40 40 52 52 Q62 36 74 50 Q86 40 94 56" fill="#f3d27a" stroke={T} strokeWidth="3" />
      <path d="M40 70 H82 M48 80 H74" stroke={T} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  bolos: (
    <>
      <path d="M24 82 L60 36 L98 82 Z" fill="#f3d27a" stroke={T} strokeWidth="4" strokeLinejoin="round" />
      <path d="M36 68 H86 M30 76 H92" stroke={T} strokeWidth="3" />
      <path d="M48 52 Q60 46 72 52" fill="none" stroke={T} strokeWidth="3" />
      <rect x="18" y="82" width="86" height="7" rx="3" fill={T} />
    </>
  ),
  bebidas: (
    <>
      <path d="M38 34 H82 L76 92 H44 Z" fill={P} stroke={T} strokeWidth="4" strokeLinejoin="round" />
      <path d="M41 52 H79 L75 90 H45 Z" fill="#b3432a" opacity="0.85" />
      <path d="M66 34 L74 14" stroke={T} strokeWidth="4" strokeLinecap="round" />
      <circle cx="54" cy="66" r="3" fill={P} />
      <circle cx="64" cy="76" r="2.5" fill={P} />
    </>
  ),
  juninos: (
    <>
      <path d="M60 16 Q84 40 76 92 H44 Q36 40 60 16 Z" fill="#f3d27a" stroke={T} strokeWidth="4" />
      <path d="M50 40 H70 M47 52 H73 M46 64 H74 M47 76 H73 M60 24 V88" stroke={T} strokeWidth="2.5" />
      <path d="M44 92 Q22 70 28 44 Q38 66 52 74 Z" fill="#7c9a5a" stroke={T} strokeWidth="3" />
      <path d="M76 92 Q98 70 92 44 Q82 66 68 74 Z" fill="#7c9a5a" stroke={T} strokeWidth="3" />
    </>
  ),
}

export default function Ilustra({ categoria, className = '' }) {
  return (
    <span className={`ilustra ${className}`} style={{ background: FUNDOS[categoria] ?? FUNDOS.tapiocas }} aria-hidden="true">
      <svg viewBox="0 0 120 110">
        <Sol />
        {DESENHOS[categoria] ?? DESENHOS.tapiocas}
      </svg>
    </span>
  )
}
