// Selo da marca: sol de cordel com mandacaru.
export default function Selo({ className = 'marca-selo' }) {
  const raios = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI * 2) / 12
    return <path key={i} d={`M${24 + Math.cos(a) * 15} ${24 + Math.sin(a) * 15} L${24 + Math.cos(a + 0.13) * 22} ${24 + Math.sin(a + 0.13) * 22} L${24 + Math.cos(a - 0.13) * 22} ${24 + Math.sin(a - 0.13) * 22}Z`} />
  })
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <g fill="#1e1a16">{raios}</g>
      <circle cx="24" cy="24" r="14" fill="#e0a526" stroke="#1e1a16" strokeWidth="2.5" />
      <path d="M24 34V16m0 6h-4v-5m4 9h4v-6" fill="none" stroke="#3f6b3a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
