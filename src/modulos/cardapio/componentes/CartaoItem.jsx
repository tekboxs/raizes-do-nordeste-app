import Ilustra from './Ilustra'
import { IconeMais } from './Icones'
import { dinheiro } from '../domain/formato'
import { TEXTO_MOTIVO } from '../domain/disponibilidade'

export default function CartaoItem({ item, disp, aoAbrir }) {
  const indisponivel = !disp.disponivel
  return (
    <button
      type="button"
      className={`item ${indisponivel ? 'indisponivel' : ''}`}
      onClick={() => !indisponivel && aoAbrir(item)}
      aria-disabled={indisponivel}
      aria-label={`${item.nome}, ${dinheiro(item.preco)}${indisponivel ? `, indisponível: ${TEXTO_MOTIVO[disp.motivo]}` : ''}`}
    >
      <Ilustra item={item} />
      <span className="item-corpo">
        {item.sazonal === 'junino' && <span className="selo">São João</span>}
        <span className="item-titulo">{item.nome}</span>
        <span className="desc">{item.descricao}</span>
        <span className="item-rodape">
          <span className="preco">{dinheiro(item.preco)}</span>
          {indisponivel ? <span className="motivo">{TEXTO_MOTIVO[disp.motivo]}</span> : <span className="mais-item" aria-hidden="true">
              <IconeMais />
            </span>}
        </span>
      </span>
    </button>
  )
}
