import Ilustra from '../../../componentes/Ilustra'
import { IconeMais } from '../../../componentes/Icones'
import { dinheiro } from '../../../core/formato'
import { TEXTO_MOTIVO } from '../../../dominio/disponibilidade'

export default function CartaoItem({ item, disp, aoAbrir, destaque = false, prioridade = false }) {
  const indisponivel = !disp.disponivel
  const classes = ['item', `cat-${item.categoria}`, destaque && 'destaque', indisponivel && 'indisponivel'].filter(Boolean).join(' ')
  return (
    <button
      type="button"
      className={classes}
      onClick={() => !indisponivel && aoAbrir(item)}
      aria-disabled={indisponivel}
      aria-label={`${item.nome}, ${dinheiro(item.preco)}${indisponivel ? `, indisponível: ${TEXTO_MOTIVO[disp.motivo]}` : ''}`}
    >
      <span className="item-corpo">
        {item.sazonal === 'junino' && <span className="selo">São João</span>}
        <span className="item-titulo">{item.nome}</span>
        <span className="preco">{dinheiro(item.preco)}</span>
        {destaque && <span className="desc">{item.descricao}</span>}
        {indisponivel && <span className="motivo">{TEXTO_MOTIVO[disp.motivo]}</span>}
      </span>
      <Ilustra item={item} prioridade={prioridade} />
      {!indisponivel && (
        <span className="mais-item" aria-hidden="true">
          <IconeMais />
        </span>
      )}
    </button>
  )
}
