// Padrão visual de QR Code (não é um QR real): só para representar o Pix simulado.
const N = 21
const ehMarcador = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7)

// gera as células de forma determinística a partir da semente (função pura, fora do componente)
function celulas(semente) {
  let h = 0
  for (const c of semente) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const lista = []
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (ehMarcador(x, y)) continue
      h = (Math.imul(h, 1103515245) + 12345) >>> 0
      if (h / 2 ** 32 > 0.52) lista.push([x, y])
    }
  return lista
}

export default function QrFalso({ semente, rotulo = 'QR Code do Pix (simulado)' }) {
  const olho = (x, y) => (
    <g key={`${x}${y}`}>
      <rect x={x} y={y} width="7" height="7" />
      <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  )
  return (
    <svg className="qr" viewBox={`0 0 ${N} ${N}`} role="img" aria-label={rotulo} shapeRendering="crispEdges">
      <g fill="#1e1a16">
        {celulas(semente).map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
        {olho(0, 0)}
        {olho(N - 7, 0)}
        {olho(0, N - 7)}
      </g>
    </svg>
  )
}
