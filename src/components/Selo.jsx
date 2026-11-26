// Marca: mandacaru em traço único sobre um quadrado terracota. Chapado, uma cor só.
export default function Selo({ className = 'marca-selo' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#b5432a" />
      <path d="M16 25V8m0 9h-4.5V11.5m4.5 8.5h4.5v-6" fill="none" stroke="#fbf6ee" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
