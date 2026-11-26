import { buscarItem } from '../data/cardapio'
import { dinheiro } from '../domain/formato'
import { TEXTO_MOTIVO } from '../domain/disponibilidade'
import { useApp } from '../state/AppProvider'
import Quantidade from './Quantidade'

// Lista de linhas + totais. "editavel" mostra os controles de quantidade.
export function LinhasSacola({ linhas, problemas = [], editavel = true }) {
  const { dispatch } = useApp()
  const motivoDe = (linhaId) => problemas.find((p) => p.linha.linhaId === linhaId)?.motivo
  return (
    <ul className="linhas">
      {linhas.map((l) => {
        const item = buscarItem(l.itemId)
        const motivo = motivoDe(l.linhaId)
        return (
          <li key={l.linhaId} className={`linha ${motivo ? 'problema' : ''}`}>
            <div>
              <div className="linha-nome">
                {editavel ? '' : `${l.qtd}× `}
                {item.nome}
              </div>
              {l.obs && <div className="linha-obs">Obs.: {l.obs}</div>}
              {motivo && <div className="erro-campo">{TEXTO_MOTIVO[motivo]}. Remova para continuar.</div>}
            </div>
            <div className="preco">{dinheiro(item.preco * l.qtd)}</div>
            {editavel && (
              <div className="linha-controles">
                <Quantidade
                  valor={l.qtd}
                  rotulo={`Quantidade de ${item.nome}`}
                  aoMudar={(qtd) => dispatch({ tipo: 'carrinho', acao: { tipo: 'alterarQtd', linhaId: l.linhaId, qtd } })}
                />
                <button className="link-botao perigo" onClick={() => dispatch({ tipo: 'carrinho', acao: { tipo: 'remover', linhaId: l.linhaId } })}>
                  Remover
                </button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function Totais({ totais, cupom, resgate, recompensa }) {
  return (
    <div className="totais">
      <div>
        <span>Subtotal</span>
        <span>{dinheiro(totais.subtotal)}</span>
      </div>
      {cupom?.ok && (
        <div className="desconto">
          <span>Cupom {cupom.codigo}</span>
          <span>− {dinheiro(cupom.desconto)}</span>
        </div>
      )}
      {resgate?.ok && (
        <div className="desconto">
          <span>{recompensa.nome}</span>
          <span>− {dinheiro(resgate.desconto)}</span>
        </div>
      )}
      <div className="total">
        <span>Total</span>
        <span>{dinheiro(totais.total)}</span>
      </div>
    </div>
  )
}
