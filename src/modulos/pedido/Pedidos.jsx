import { Link } from 'react-router-dom'
import { useApp, useAgora } from '../../estado/AppProvider'
import { ETAPAS, statusAtual } from '../../dominio/pedido'
import { dinheiro, dataHora } from '../../core/formato'
import { buscarUnidade } from '../../dados/unidades'
import { ROTAS } from '../../app/rotas'

const NOME_STATUS = {
  ...Object.fromEntries(ETAPAS.map((e) => [e.id, e.nome])),
  cancelado: 'Cancelado',
  'pagamento-recusado': 'Pagamento recusado',
}

export default function Pedidos() {
  const { estado, conta } = useApp()
  const agora = useAgora(2000)
  const meus = estado.pedidos.filter((p) => (conta ? p.contaId === conta.id : !p.contaId))

  return (
    <>
      <h1>Meus pedidos</h1>
      {!conta && (
        <p>
          Mostrando pedidos feitos neste aparelho sem conta. <Link to={ROTAS.entrar(ROTAS.pedidos)}>Entre</Link> para ver o histórico da sua conta.
        </p>
      )}
      {meus.length === 0 ? (
        <div className="vazio">
          <p>Nenhum pedido por aqui ainda.</p>
          <Link className="botao" to={ROTAS.cardapio}>
            Fazer um pedido
          </Link>
        </div>
      ) : (
        <ul className="lista-pedidos">
          {meus.map((p) => {
            const s = statusAtual(p, agora, estado.demo.velocidade)
            return (
              <li key={p.id}>
                <Link to={ROTAS.pedido(p.id)} className="cartao pedido-resumo">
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
