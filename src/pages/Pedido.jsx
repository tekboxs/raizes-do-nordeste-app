import { Link, Navigate, useParams } from 'react-router-dom'
import { useApp, useAgora } from '../state/AppProvider'
import { codigoRetirada, ETAPAS, statusAtual } from '../domain/pedido'
import { dinheiro, dataHora, METODOS } from '../domain/formato'
import { pontosGanhos } from '../domain/fidelidade'
import { buscarUnidade } from '../data/unidades'
import { LinhasSacola } from '../components/ResumoSacola'
import LinhaDoTempo from '../components/LinhaDoTempo'

export default function Pedido() {
  const { id } = useParams()
  const { estado, dispatch, conta } = useApp()
  const agora = useAgora(1000)
  const pedido = estado.pedidos.find((p) => p.id === id)
  if (!pedido) return <Navigate to="/pedidos" replace />

  const unidade = buscarUnidade(pedido.unidadeId)
  const status = statusAtual(pedido, agora, estado.demo.velocidade)
  const etapa = ETAPAS.find((e) => e.id === status)
  const ganhou = pedido.contaId && conta?.id === pedido.contaId && conta.consentimentos.fidelidade.ativo && pedido.pagamento.estado === 'aprovado'

  return (
    <>
      <Link to="/pedidos" className="voltar">
        ← Meus pedidos
      </Link>
      <div className="layout-duplo">
        <div style={{ display: 'grid', gap: 20 }}>
          {status === 'cancelado' ? (
            <div className="aviso">
              <h1 style={{ fontSize: '1.6rem' }}>Pedido cancelado</h1>
              <p>Este pedido foi cancelado antes do pagamento. Nada foi cobrado.</p>
            </div>
          ) : (
            <div className="bilhete" aria-live="polite">
              <p className="sobrelinha">{etapa?.nome ?? 'Pedido'}</p>
              {pedido.pagamento.estado === 'aprovado' ? (
                <>
                  <p style={{ margin: 0 }}>Código de retirada</p>
                  <p className="codigo">{codigoRetirada(pedido.id)}</p>
                  <p style={{ margin: 0 }}>
                    Chamaremos por <strong>{pedido.nomeChamada}</strong> no balcão de {unidade.nome}.
                  </p>
                </>
              ) : (
                <>
                  <h1 style={{ fontSize: '1.6rem' }}>Falta o pagamento</h1>
                  <Link className="botao" to={`/pagamento/${pedido.id}`}>
                    Pagar agora
                  </Link>
                </>
              )}
            </div>
          )}

          {status !== 'cancelado' && (
            <section className="cartao" aria-labelledby="h-status">
              <h2 id="h-status" style={{ fontSize: '1.2rem' }}>
                Acompanhe
              </h2>
              <LinhaDoTempo status={status} />
              {status === 'pronto' && (
                <div className="aviso ok">
                  <p>
                    Seu pedido está te esperando! Mostre o código <strong>{codigoRetirada(pedido.id)}</strong> no balcão.
                  </p>
                  <button className="botao pequeno" onClick={() => dispatch({ tipo: 'confirmarRetirada', pedidoId: pedido.id })}>
                    Simular retirada no balcão
                  </button>
                </div>
              )}
              {['recebido', 'em-preparo'].includes(status) && (
                <p style={{ fontSize: '0.88rem', color: 'var(--tinta-2)' }}>
                  Tempo médio de preparo nesta unidade: {pedido.tempoPreparoMin} min. A tela atualiza sozinha.
                  {estado.demo.velocidade > 1 && ` (Relógio acelerado ${estado.demo.velocidade}× para demonstração.)`}
                </p>
              )}
            </section>
          )}
        </div>

        <aside className="cartao" aria-labelledby="h-detalhes">
          <h2 id="h-detalhes" style={{ fontSize: '1.2rem' }}>
            Pedido {pedido.id}
          </h2>
          <p style={{ fontSize: '0.9rem' }}>
            {dataHora(pedido.criadoEm)} · {unidade.nome}, {unidade.cidade} · {pedido.consumo === 'local' ? 'comer na loja' : 'pick-up'} · canal {pedido.canal}
          </p>
          <LinhasSacola linhas={pedido.linhas} editavel={false} />
          <div className="totais">
            {pedido.descontos > 0 && (
              <div className="desconto">
                <span>Descontos</span>
                <span>− {dinheiro(pedido.descontos)}</span>
              </div>
            )}
            <div className="total">
              <span>Total</span>
              <span>{dinheiro(pedido.total)}</span>
            </div>
          </div>
          {pedido.pagamento.estado === 'aprovado' && (
            <p style={{ fontSize: '0.9rem' }}>
              Pago com {METODOS[pedido.pagamento.metodo]} · transação {pedido.pagamento.transacaoId ?? 'confirmada'}
            </p>
          )}
          {ganhou && <p className="desconto">+{pontosGanhos(pedido.total)} pontos creditados.</p>}
          {pedido.pagamento.tentativas.length > 1 && (
            <details>
              <summary>Tentativas de pagamento ({pedido.pagamento.tentativas.length})</summary>
              <ul>
                {pedido.pagamento.tentativas.map((t) => (
                  <li key={t.em}>
                    {dataHora(t.em)} · {METODOS[t.metodo]} · {t.resultado}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </aside>
      </div>
    </>
  )
}
