import { ETAPAS, indiceEtapa } from '../../../dominio/pedido'

export default function LinhaDoTempo({ status }) {
  const atual = indiceEtapa(status)
  return (
    <ol className="linha-do-tempo trilha-pagamento" aria-label="Status do pedido">
      {ETAPAS.map((e, i) => {
        const classe = i < atual || status === 'retirado' ? 'feito' : i === atual ? 'atual' : ''
        return (
          <li key={e.id} className={classe} aria-current={i === atual ? 'step' : undefined}>
            <span className="marco" aria-hidden="true">
              {classe === 'feito' ? '✓' : i + 1}
            </span>
            <span>
              <strong>{classe === 'feito' && e.id === 'aguardando-pagamento' ? 'Pagamento confirmado' : e.nome}</strong>
              {i === atual && <small>{e.texto}</small>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
