// Ilustrações chapadas em SVG, uma por item do cardápio (sem foto: carrega na hora e pesa poucos bytes).
// Fundo neutro e suave por categoria; a cor fica no próprio prato.

const FUNDOS = {
  tapiocas: '#f3ecdf',
  cuscuz: '#f4e7d4',
  pratos: '#ebebe4',
  bolos: '#f2e6dd',
  bebidas: '#ede7de',
  juninos: '#eeeadb',
}

// item usado quando só a categoria é conhecida
const PADRAO = {
  tapiocas: 'tapioca-queijo',
  cuscuz: 'cuscuz-ovo',
  pratos: 'baiao-de-dois',
  bolos: 'bolo-rolo',
  bebidas: 'cafe-coado',
  juninos: 'pamonha',
}

const SOMBRA = 'rgba(43,37,32,0.08)'

const Prato = () => (
  <>
    <ellipse cx="80" cy="96" rx="58" ry="9" fill={SOMBRA} />
    <ellipse cx="80" cy="88" rx="56" ry="13" fill="#ffffff" />
    <ellipse cx="80" cy="87" rx="42" ry="8" fill="#f1ede6" />
  </>
)

function Tapioca({ recheio, extra }) {
  return (
    <>
      <Prato />
      <path d="M34 84 A46 42 0 0 1 126 84 Z" fill="#fbf7ef" stroke="#e2cfa8" strokeWidth="2" />
      <path d="M44 84 A36 32 0 0 1 116 84" fill="none" stroke="#efe3c9" strokeWidth="3" />
      <circle cx="62" cy="62" r="3" fill="#e6d2a9" />
      <circle cx="94" cy="58" r="2.5" fill="#e6d2a9" />
      <circle cx="80" cy="50" r="2" fill="#e6d2a9" />
      <path d="M38 84 Q47 76 56 84 Q65 76 74 84 Q83 76 92 84 Q101 76 110 84 Q118 77 122 84 Z" fill={recheio} />
      {extra}
    </>
  )
}

function Cuscuz({ topo }) {
  const graos = [
    [58, 70],
    [70, 62],
    [88, 66],
    [100, 74],
    [64, 80],
    [80, 76],
    [94, 82],
    [76, 54],
  ]
  return (
    <>
      <Prato />
      <path d="M46 86 Q46 42 80 40 Q114 42 114 86 Z" fill="#efc35b" />
      <path d="M46 86 Q46 64 56 54 Q52 70 56 86 Z" fill="#e3b04a" />
      {graos.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#d39c33" />
      ))}
      {topo}
    </>
  )
}

function Tigela({ cor = '#c45a3c', borda = '#a94a30', conteudo, children }) {
  return (
    <>
      <ellipse cx="80" cy="102" rx="44" ry="7" fill={SOMBRA} />
      <path d="M34 62 H126 Q122 98 80 100 Q38 98 34 62 Z" fill={cor} />
      <ellipse cx="80" cy="62" rx="46" ry="10" fill={borda} />
      <ellipse cx="80" cy="61" rx="41" ry="7.5" fill={conteudo} />
      {children}
    </>
  )
}

function Caneca({ cor, bebida, children }) {
  return (
    <>
      <ellipse cx="80" cy="98" rx="42" ry="8" fill="#ffffff" />
      <ellipse cx="80" cy="99" rx="30" ry="4" fill={SOMBRA} />
      <path d="M100 58 q18 0 18 14 q0 14 -18 14" fill="none" stroke={cor} strokeWidth="7" />
      <rect x="52" y="46" width="50" height="50" rx="10" fill={cor} />
      <ellipse cx="77" cy="48" rx="23" ry="5" fill={bebida} />
      {children}
    </>
  )
}

function Copo({ suco, children }) {
  return (
    <>
      <ellipse cx="80" cy="102" rx="26" ry="5" fill={SOMBRA} />
      <path d="M58 30 H102 L96 100 H64 Z" fill="#ffffff" fillOpacity="0.75" />
      <path d="M60.5 44 H99.5 L94.5 98 H65.5 Z" fill={suco} />
      <rect x="68" y="50" width="9" height="9" rx="2" fill="#ffffff" fillOpacity="0.45" transform="rotate(-12 72 54)" />
      <rect x="82" y="56" width="8" height="8" rx="2" fill="#ffffff" fillOpacity="0.4" transform="rotate(10 86 60)" />
      <path d="M88 44 L100 16" stroke="#b5432a" strokeWidth="4" strokeLinecap="round" />
      {children}
    </>
  )
}

const Vapor = () => (
  <g fill="none" stroke="#cfc6b9" strokeWidth="3" strokeLinecap="round">
    <path d="M70 38 q-5 -7 0 -14 q5 -7 0 -14" />
    <path d="M84 38 q-5 -7 0 -14 q5 -7 0 -14" />
  </g>
)

const DESENHOS = {
  'tapioca-coco': () => (
    <Tapioca
      recheio="#fbf7ee"
      extra={
        <g stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round">
          <path d="M52 76 l5 -3 M68 75 l5 -2 M88 76 l5 -3 M104 76 l5 -2" />
          <path d="M44 82 Q62 76 80 82 Q98 76 118 82" fill="none" stroke="#e9d3a4" strokeWidth="3" />
        </g>
      }
    />
  ),
  'tapioca-carne-sol': () => (
    <Tapioca
      recheio="#f2c94c"
      extra={
        <g fill="#8a4b2c">
          <rect x="50" y="74" width="9" height="6" rx="2" transform="rotate(-14 54 77)" />
          <rect x="72" y="73" width="10" height="6" rx="2" transform="rotate(10 77 76)" />
          <rect x="96" y="74" width="9" height="6" rx="2" transform="rotate(-8 100 77)" />
        </g>
      }
    />
  ),
  'tapioca-queijo': () => <Tapioca recheio="#f2c94c" extra={<path d="M58 84 q2 6 6 6 M92 84 q1 5 4 7" stroke="#f2c94c" strokeWidth="4" strokeLinecap="round" fill="none" />} />,
  'cuscuz-ovo': () => (
    <Cuscuz
      topo={
        <>
          <path d="M60 46 Q62 32 78 34 Q94 30 100 42 Q104 52 90 52 Q74 56 64 52 Q56 50 60 46 Z" fill="#fffaf0" />
          <circle cx="80" cy="43" r="7" fill="#f2a93b" />
          <circle cx="78" cy="41" r="2" fill="#f7c672" />
        </>
      }
    />
  ),
  'cuscuz-charque': () => (
    <Cuscuz
      topo={
        <>
          <path d="M60 46 Q70 34 82 38 Q96 34 102 46 Q90 50 80 48 Q68 52 60 46 Z" fill="#9b5a3a" />
          <path d="M66 42 l6 -2 M84 40 l7 1 M92 44 l5 -1" stroke="#7a4129" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="72" cy="38" r="2.2" fill="#5f8a4a" />
          <circle cx="88" cy="37" r="2.2" fill="#5f8a4a" />
          <circle cx="96" cy="42" r="2" fill="#5f8a4a" />
        </>
      }
    />
  ),
  'baiao-de-dois': () => (
    <Tigela conteudo="#efe4cf">
      {[
        [58, 60],
        [66, 64],
        [76, 58],
        [88, 63],
        [98, 59],
        [104, 63],
        [70, 57],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.6" ry="1.8" fill="#6b3b2a" />
      ))}
      <rect x="80" y="56" width="6" height="6" rx="1.5" fill="#f2c94c" />
      <rect x="92" y="55" width="6" height="6" rx="1.5" fill="#f2c94c" />
      <rect x="62" y="59" width="6" height="6" rx="1.5" fill="#f2c94c" />
      <circle cx="84" cy="64" r="2" fill="#5f8a4a" />
      <circle cx="72" cy="62" r="1.8" fill="#5f8a4a" />
    </Tigela>
  ),
  'escondidinho-macaxeira': () => (
    <>
      <ellipse cx="80" cy="100" rx="50" ry="7" fill={SOMBRA} />
      <rect x="32" y="58" width="96" height="40" rx="12" fill="#ffffff" />
      <rect x="38" y="52" width="84" height="18" rx="8" fill="#e2a64a" />
      <circle cx="56" cy="58" r="3.5" fill="#bf7f32" />
      <circle cx="78" cy="61" r="3" fill="#bf7f32" />
      <circle cx="100" cy="57" r="3.5" fill="#bf7f32" />
      <circle cx="112" cy="63" r="2.5" fill="#bf7f32" />
      <path d="M38 64 q4 8 10 6 M104 66 q3 7 8 5" stroke="#efc35b" strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  ),
  'bolo-macaxeira': () => (
    <>
      <Prato />
      <path d="M50 54 L110 54 L110 84 L50 84 Z" fill="#e9b45a" />
      <path d="M50 54 L110 54 L104 46 L56 46 Z" fill="#f0c879" />
      <rect x="50" y="52" width="60" height="7" fill="#c47a2c" />
      <circle cx="64" cy="70" r="1.8" fill="#d39c42" />
      <circle cx="84" cy="66" r="1.8" fill="#d39c42" />
      <circle cx="98" cy="74" r="1.8" fill="#d39c42" />
      <circle cx="74" cy="78" r="1.8" fill="#d39c42" />
    </>
  ),
  'bolo-rolo': () => (
    <>
      <Prato />
      <ellipse cx="80" cy="64" rx="30" ry="24" fill="#f1d9a8" />
      <path
        d="M80 64 m-4 0 a4 4 0 1 1 8 0 a8 7 0 1 1 -16 0 a12 10 0 1 1 24 0 a16 13 0 1 1 -32 0 a20 16 0 1 1 40 0 a24 19 0 1 1 -48 0"
        fill="none"
        stroke="#b8432f"
        strokeWidth="2.6"
      />
    </>
  ),
  'cafe-coado': () => (
    <>
      <Vapor />
      <Caneca cor="#c45a3c" bebida="#4a2c1d" />
    </>
  ),
  'suco-caja': () => (
    <Copo suco="#f2a13b">
      <circle cx="116" cy="92" r="9" fill="#f2c94c" />
      <path d="M116 83 q4 -6 9 -5" stroke="#5f8a4a" strokeWidth="3" strokeLinecap="round" fill="none" />
    </Copo>
  ),
  'suco-graviola': () => (
    <Copo suco="#e6e9c9">
      <path d="M110 100 Q112 80 126 74 Q128 92 110 100 Z" fill="#6f9a52" />
      <path d="M112 98 L124 78" stroke="#557c3e" strokeWidth="1.5" />
    </Copo>
  ),
  pamonha: () => (
    <>
      <ellipse cx="80" cy="100" rx="46" ry="6" fill={SOMBRA} />
      <path d="M36 92 Q46 52 80 44 Q114 52 124 92 Q80 102 36 92 Z" fill="#a7bd72" />
      <path d="M50 90 Q58 62 80 56 Q102 62 110 90 Q80 96 50 90 Z" fill="#8fa95d" />
      <ellipse cx="80" cy="78" rx="24" ry="14" fill="#f3d27a" />
      <path d="M80 64 V92" stroke="#e6bf5a" strokeWidth="2" />
      <path d="M58 72 Q80 80 102 72" stroke="#8a6a3a" strokeWidth="2.5" fill="none" />
    </>
  ),
  canjica: () => (
    <Tigela cor="#ffffff" borda="#ece6dc" conteudo="#f6e2a8">
      {[
        [64, 60],
        [76, 63],
        [88, 58],
        [98, 62],
        [82, 59],
        [70, 58],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#a0522d" />
      ))}
      <path d="M96 52 L120 40" stroke="#a0522d" strokeWidth="5" strokeLinecap="round" />
    </Tigela>
  ),
  quentao: () => (
    <>
      <Vapor />
      <Caneca cor="#7c8a5a" bebida="#8f2f1e">
        <circle cx="62" cy="47" r="9" fill="#f08a3c" />
        <circle cx="62" cy="47" r="6" fill="#f6b26b" />
        <path d="M86 50 L98 28" stroke="#a0522d" strokeWidth="5" strokeLinecap="round" />
      </Caneca>
    </>
  ),
}

export default function Ilustra({ item, categoria, className = '' }) {
  const cat = item?.categoria ?? categoria ?? 'tapiocas'
  const desenho = DESENHOS[item?.id] ?? DESENHOS[PADRAO[cat]] ?? DESENHOS['tapioca-queijo']
  return (
    <span className={`ilustra ${className}`} style={{ background: FUNDOS[cat] ?? FUNDOS.tapiocas }} aria-hidden="true">
      <svg viewBox="0 0 160 120">{desenho()}</svg>
    </span>
  )
}
