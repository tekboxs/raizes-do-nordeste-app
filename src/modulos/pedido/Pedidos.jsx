import { Link } from 'react-router-dom'
import { useApp, useAgora } from '../state/AppProvider'
import { ETAPAS, statusAtual } from '../domain/pedido'
import { dinheiro, dataHora } from '../domain/formato'
import { buscarUnidade } from '../data/unidades'

const NOME_STATUS = {
  ...Object.fromEntries(ETAPAS.map((e) => [e.id, e.nome])),
  cancelado: 'Cancelado',
  'pagamento-recusado': 'Pagamento recusado',
}

export default function Pedidos() {
  const { estado, conta } = useApp()
  const agora = useAgora(2000)
  // com conta: pedidos da conta; sem conta: pedidos feitos neste aparelho sem conta
  const meus = estado.pedidos.filter((p) => (conta ? p.contaId === conta.id : !p.contaId))

  return (
    <>
      <h1>Meus pedidos</h1>
      {!conta && (
        <p>
          Mostrando pedidos feitos neste aparelho sem conta. <Link to="/entrar?voltar=/pedidos">Entre</Link> para ver o histórico da sua conta.
        </p>
      )}
      {meus.length === 0 ? (
        <div className="vazio">
          <p>Nenhum pedido por aqui ainda.</p>
          <Link className="botao" to="/cardapio">
            Fazer um pedido
          </Link>
        </div>
      ) : (
        <ul className="lista-pedidos">
          {meus.map((p) => {
            const s = statusAtual(p, agora, estado.demo.velocidade)
            return (
              <li key={p.id}>
                <Link to={`/pedido/${p.id}`} className="cartao pedido-resumo">
                  <strong>{p.id}</strong>
                  <span className={`selo ${s === 'pronto' ? 'verde' : s === 'cancelado' || s === 'pagamento-recusado' ? 'terracota' : s === 'retirado' ? '' : 'acafrao'}`}>{NOME_STATUS[s]}</span>
                  <small>
                    {dataHora(p.criadoEm)} · {buscarUnidade(p.unidadeId)?.nome}
                  </small>
                  <span className="preco">{dinheiro(p.total)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
