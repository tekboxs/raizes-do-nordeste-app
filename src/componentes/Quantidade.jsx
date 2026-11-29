import { MAX_POR_LINHA } from '../dominio/carrinho'

export default function Quantidade({ valor, aoMudar, minimo = 0, rotulo = 'Quantidade' }) {
  return (
    <div className="quantidade" role="group" aria-label={rotulo}>
      <button type="button" onClick={() => aoMudar(valor - 1)} disabled={valor <= minimo} aria-label="Diminuir">
        −
      </button>
      <span aria-live="polite">{valor}</span>
      <button type="button" onClick={() => aoMudar(valor + 1)} disabled={valor >= MAX_POR_LINHA} aria-label="Aumentar">
        +
      </button>
    </div>
  )
}
