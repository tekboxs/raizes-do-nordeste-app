import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { gatewayPadrao, processarPagamento } from '../domain/pagamento'
import { dinheiro, METODOS } from '../domain/formato'
import { linhasIndisponiveis } from '../domain/carrinho'
import { buscarUnidade } from '../data/unidades'
import { validarCartao, validarCvv, validarValidade } from '../domain/validacao'
import { LinhasSacola } from '../components/ResumoSacola'
import TrilhaPagamento from '../components/TrilhaPagamento'
import QrFalso from '../components/QrFalso'
import { IconeCadeado } from '../components/Icones'

const METODOS_APP = ['pix', 'credito', 'debito', 'carteira']

export default function Pagamento() {
  const { id } = useParams()
  const { estado, dispatch, opcoesDisponibilidade } = useApp()
  const navegar = useNavigate()
  const pedido = estado.pedidos.find((p) => p.id === id)

  const [metodo, setMetodo] = useState('pix')
  const [cartao, setCartao] = useState({ numero: '', validade: '', cvv: '', nome: '' })
  const [errosCartao, setErrosCartao] = useState({})
  const [fase, setFase] = useState('pronto')
  const [mensagem, setMensagem] = useState('')
  const montado = useRef(true)

  useEffect(() => {
    montado.current = true
    return () => {
      montado.current = false
    }
  }, [])

  if (!pedido) return <Navigate to="/pedidos" replace />
  if (pedido.pagamento.estado === 'aprovado' && fase !== 'aprovado') return <Navigate to={`/pedido/${id}`} replace />
  if (pedido.canceladoEm) return <Navigate to={`/pedido/${id}`} replace />

  const unidade = buscarUnidade(pedido.unidadeId)
  const ocupado = fase === 'enviando'

  function validarFormCartao() {
    if (metodo !== 'credito' && metodo !== 'debito') return true
    const e = {
      numero: validarCartao(cartao.numero),
      validade: validarValidade(cartao.validade),
      cvv: validarCvv(cartao.cvv),
      nome: cartao.nome.trim() ? null : 'Informe o nome impresso no cartão.',
    }
    const f = Object.fromEntries(Object.entries(e).filter(([, v]) => v))
    setErrosCartao(f)
    return Object.keys(f).length === 0
  }

  async function pagar() {
    if (ocupado) return // evita duplo envio
    // revalida estoque/disponibilidade no último momento
    const problemas = linhasIndisponiveis(pedido.linhas, unidade, opcoesDisponibilidade)
    if (problemas.length) {
      setFase('pronto')
      setMensagem('Um item do pedido ficou indisponível. Volte à sacola para ajustar.')
      return
    }
    if (!validarFormCartao()) return
    setFase('enviando')
    setMensagem('')
    const resultado = await processarPagamento({ gateway: gatewayPadrao, pedido, metodo, cenario: estado.demo.cenario })
    dispatch({ tipo: 'resultadoPagamento', pedidoId: pedido.id, metodo, resultado })
    if (!montado.current) return
    setFase(resultado.estado)
    if (resultado.estado === 'recusado') setMensagem(resultado.motivo)
    if (resultado.estado === 'aprovado') setTimeout(() => montado.current && navegar(`/pedido/${pedido.id}`), 1400)
  }

  function consultar() {
    const r = gatewayPadrao.consultar(pedido.id)
    if (r.status === 'aprovado') {
      dispatch({ tipo: 'resultadoPagamento', pedidoId: pedido.id, metodo, resultado: { estado: 'aprovado', transacaoId: r.transacaoId } })
      setFase('aprovado')
      setTimeout(() => montado.current && navegar(`/pedido/${pedido.id}`), 1400)
    } else if (r.status === 'recusado') {
      setFase('recusado')
      setMensagem(r.motivo)
    } else {
      setMensagem('O parceiro ainda está processando. Aguarde alguns segundos e consulte de novo. Não é preciso pagar outra vez.')
    }
  }

  function cancelar() {
    dispatch({ tipo: 'cancelarPedido', pedidoId: pedido.id })
    navegar('/carrinho')
  }

  const campoCartao = (campo, rotulo, props) => (
    <div className="campo">
      <label htmlFor={`cartao-${campo}`}>{rotulo}</label>
      <input
        id={`cartao-${campo}`}
        value={cartao[campo]}
        onChange={(e) => setCartao((c) => ({ ...c, [campo]: e.target.value }))}
        aria-invalid={!!errosCartao[campo]}
        disabled={ocupado}
        {...props}
      />
      {errosCartao[campo] && <span className="erro-campo">{errosCartao[campo]}</span>}
    </div>
  )

  return (
    <>
      <p className="sobrelinha">Passo 4 de 4</p>
      <h1>Pagamento</h1>
      <div className="layout-duplo">
        <section className="cartao" aria-labelledby="h-forma">
          <h2 id="h-forma" style={{ fontSize: '1.2rem' }}>
            Forma de pagamento
          </h2>
          <div className="metodos" role="radiogroup" aria-label="Forma de pagamento">
            {METODOS_APP.map((m) => (
              <label key={m} className={`opcao ${metodo === m ? 'marcada' : ''}`}>
                <input type="radio" name="metodo" checked={metodo === m} onChange={() => setMetodo(m)} disabled={ocupado || fase === 'aprovado'} />
                {METODOS[m]}
              </label>
            ))}
          </div>

          <div className="parceiro">
            <div className="parceiro-topo">
              <IconeCadeado /> Ambiente do parceiro de pagamento (simulado)
            </div>
            {(metodo === 'credito' || metodo === 'debito') && (
              <>
                {campoCartao('numero', 'Número do cartão', { inputMode: 'numeric', autoComplete: 'cc-number', placeholder: '4111 1111 1111 1111' })}
                <div className="linha-campos">
                  {campoCartao('validade', 'Validade', { placeholder: 'MM/AA', autoComplete: 'cc-exp', inputMode: 'numeric' })}
                  {campoCartao('cvv', 'CVV', { inputMode: 'numeric', autoComplete: 'cc-csc', maxLength: 4 })}
                </div>
                {campoCartao('nome', 'Nome impresso no cartão', { autoComplete: 'cc-name' })}
              </>
            )}
            {metodo === 'pix' && (
              <>
                <QrFalso semente={pedido.id} />
                <p>Ao confirmar, o parceiro gera o Pix. No protótipo, a confirmação chega sozinha.</p>
              </>
            )}
            {metodo === 'carteira' && <p>Você será levado ao app da sua carteira digital para autorizar. No protótipo, a autorização é simulada.</p>}
            <p style={{ fontSize: '0.85rem', margin: 0 }}>
              Os dados de pagamento vão direto para o parceiro. A Raízes do Nordeste não vê nem guarda número de cartão.
            </p>
          </div>

          <TrilhaPagamento fase={fase} />

          <div aria-live="assertive">
            {fase === 'aprovado' && (
              <div className="aviso ok">
                <p>
                  <strong>Pagamento aprovado!</strong> Levando você para o acompanhamento do pedido...
                </p>
              </div>
            )}
            {fase === 'recusado' && (
              <div className="aviso erro">
                <p>
                  <strong>Pagamento recusado.</strong> {mensagem}
                </p>
                <p>Você pode tentar de novo ou escolher outra forma de pagamento. Seu pedido continua salvo.</p>
              </div>
            )}
            {fase === 'indisponivel' && (
              <div className="aviso erro">
                <p>
                  <strong>O serviço de pagamento está fora do ar.</strong> Nada foi cobrado. Tente de novo em instantes ou pague no balcão da loja informando o pedido {pedido.id}.
                </p>
              </div>
            )}
            {fase === 'sem-resposta' && (
              <div className="aviso atencao">
                <p>
                  <strong>O parceiro está demorando para responder.</strong> Não pague de novo: se a cobrança for aprovada, ela aparece aqui.
                </p>
                <button className="botao pequeno azul" onClick={consultar}>
                  Consultar situação do pagamento
                </button>
              </div>
            )}
            {fase === 'pronto' && mensagem && (
              <div className="aviso erro">
                <p>{mensagem}</p>
                <Link to="/carrinho">Voltar à sacola</Link>
              </div>
            )}
            {fase === 'sem-resposta' && mensagem && <p role="status">{mensagem}</p>}
          </div>

          {fase !== 'aprovado' && fase !== 'sem-resposta' && (
            <button className="botao cheio" onClick={pagar} disabled={ocupado}>
              {ocupado ? 'Aguardando o parceiro...' : fase === 'pronto' ? `Pagar ${dinheiro(pedido.total)}` : `Tentar de novo · ${dinheiro(pedido.total)}`}
            </button>
          )}
          {!ocupado && fase !== 'aprovado' && (
            <p style={{ marginTop: 14, textAlign: 'center' }}>
              <button className="link-botao perigo" onClick={cancelar}>
                Cancelar pedido e voltar à sacola
              </button>
            </p>
          )}
        </section>

        <aside className="cartao" aria-labelledby="h-pedido">
          <h2 id="h-pedido" style={{ fontSize: '1.2rem' }}>
            Pedido {pedido.id}
          </h2>
          <p style={{ fontSize: '0.92rem' }}>
            Retirada em <strong>{unidade.nome}</strong> ({unidade.cidade}) · {pedido.consumo === 'local' ? 'comer na loja' : 'pick-up no balcão'}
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
          <p style={{ fontSize: '0.85rem' }}>
            Cenário de teste ativo: <strong>{estado.demo.cenario}</strong> · <Link to="/demo">mudar</Link>
          </p>
        </aside>
      </div>
    </>
  )
}
