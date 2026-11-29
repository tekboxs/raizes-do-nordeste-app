import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { buscarUnidade, UNIDADES } from '../data/unidades'
import { CATEGORIAS, ITENS, buscarItem } from '../data/cardapio'
import { disponibilidade, TEXTO_MOTIVO } from '../domain/disponibilidade'
import { carrinhoReducer, subtotal, quantidadeTotal } from '../domain/carrinho'
import { dinheiro } from '../domain/formato'
import { pontosGanhos } from '../domain/fidelidade'
import { codigoRetirada, novoIdPedido } from '../domain/pedido'
import { gatewayPadrao, processarPagamento } from '../domain/pagamento'
import { useInatividade } from './useInatividade'
import Ilustra from '../components/Ilustra'
import FolhaItem from '../components/FolhaItem'
import Quantidade from '../components/Quantidade'
import TrilhaPagamento from '../components/TrilhaPagamento'
import QrFalso from '../components/QrFalso'
import Selo from '../components/Selo'
import './totem.css'

// Canal TOTEM: sem login, botões grandes, sessão apagada por inatividade.
// O pedido vai para o mesmo "back-end" (estado global) que o app, com canal = 'totem'.

const PASSOS = ['consumo', 'cardapio', 'revisao', 'identificar', 'pagamento']

function TelaInicio({ unidade, aoComecar }) {
  return (
    <button className="totem-inicio" onClick={aoComecar} aria-label="Toque para fazer seu pedido">
      <span className="totem-inicio-topo">
        <Selo className="totem-selo" />
        <span>Raízes do Nordeste</span>
        <span className="totem-inicio-unidade">
          {unidade.nome} · {unidade.cidade}
        </span>
      </span>
      <span className="totem-inicio-centro">
        <span className="totem-titulo">Peça aqui e retire no balcão</span>
        <span className="totem-vitrine" aria-hidden="true">
          {['cuscuz-ovo', 'tapioca-carne-sol', 'cafe-coado', 'bolo-rolo'].map((id, i) => (
            <Ilustra key={id} item={{ id, categoria: ['cuscuz', 'tapiocas', 'bebidas', 'bolos'][i] }} />
          ))}
        </span>
      </span>
      <span className="totem-inicio-base">
        <span className="botao totem-botao">Toque para começar</span>
        <span className="totem-rodape-inicio">Sem login. O pedido é apagado depois de 1 minuto sem uso.</span>
      </span>
    </button>
  )
}

function TelaConsumo({ aoEscolher }) {
  return (
    <div className="totem-centro">
      <h1>Onde você vai comer?</h1>
      <div className="totem-escolhas">
        <button className="totem-escolha" onClick={() => aoEscolher('local')}>
          <Ilustra categoria="pratos" />
          <span>Comer aqui</span>
        </button>
        <button className="totem-escolha" onClick={() => aoEscolher('retirada')}>
          <Ilustra categoria="bebidas" />
          <span>Para levar</span>
        </button>
      </div>
    </div>
  )
}

function TelaCardapio({ unidade, linhas, opcoes, aoAbrir, aoRevisar }) {
  const [categoria, setCategoria] = useState(CATEGORIAS[0].id)
  const itens = ITENS.filter((i) => i.categoria === categoria).map((item) => ({ item, disp: disponibilidade(item, unidade, opcoes) }))
  const qtd = quantidadeTotal(linhas)
  return (
    <div className="totem-cardapio">
      <nav className="totem-categorias" aria-label="Categorias">
        {CATEGORIAS.map((c) => (
          <button key={c.id} className={categoria === c.id ? 'ativa' : ''} onClick={() => setCategoria(c.id)} aria-pressed={categoria === c.id}>
            {c.nome}
          </button>
        ))}
      </nav>
      <div className="totem-itens">
        {itens.map(({ item, disp }) => (
          <button key={item.id} className={`totem-item ${disp.disponivel ? '' : 'indisponivel'}`} onClick={() => disp.disponivel && aoAbrir(item)} aria-disabled={!disp.disponivel}>
            <Ilustra item={item} />
            <span className="totem-item-nome">{item.nome}</span>
            <span className="totem-item-preco">{disp.disponivel ? dinheiro(item.preco) : TEXTO_MOTIVO[disp.motivo]}</span>
          </button>
        ))}
      </div>
      <div className="totem-barra">
        <span>
          {qtd} {qtd === 1 ? 'item' : 'itens'} · <strong>{dinheiro(subtotal(linhas))}</strong>
        </span>
        <button className="botao totem-botao" disabled={qtd === 0} onClick={aoRevisar}>
          Revisar pedido
        </button>
      </div>
    </div>
  )
}

function TelaRevisao({ linhas, despachar, aoVoltar, aoContinuar }) {
  return (
    <div className="totem-painel">
      <h1>Confira seu pedido</h1>
      <ul className="totem-linhas">
        {linhas.map((l) => {
          const item = buscarItem(l.itemId)
          return (
            <li key={l.linhaId}>
              <span>
                <strong>{item.nome}</strong>
                {l.obs && <small>Obs.: {l.obs}</small>}
              </span>
              <Quantidade valor={l.qtd} rotulo={`Quantidade de ${item.nome}`} aoMudar={(qtd) => despachar({ tipo: 'alterarQtd', linhaId: l.linhaId, qtd })} />
              <span className="totem-valor">{dinheiro(item.preco * l.qtd)}</span>
            </li>
          )
        })}
      </ul>
      <p className="totem-total">
        Total <strong>{dinheiro(subtotal(linhas))}</strong>
      </p>
      <div className="totem-acoes">
        <button className="botao secundario totem-botao" onClick={aoVoltar}>
          Adicionar mais
        </button>
        <button className="botao totem-botao" onClick={aoContinuar} disabled={linhas.length === 0}>
          Continuar
        </button>
      </div>
    </div>
  )
}

function TelaIdentificar({ contas, total, aoConcluir }) {
  const [tel, setTel] = useState('')
  const [erro, setErro] = useState('')
  const digitos = tel.replace(/\D/g, '')

  function tecla(t) {
    setErro('')
    if (t === 'apagar') setTel((x) => x.slice(0, -1))
    else if (digitos.length < 11) setTel((x) => x + t)
  }

  function buscar() {
    const conta = contas.find((c) => c.telefone.replace(/\D/g, '') === digitos)
    if (!conta) return setErro('Não achamos uma conta com esse número. Você pode seguir sem pontos.')
    if (!conta.consentimentos.fidelidade.ativo) return setErro('Essa conta não participa do programa de pontos. Ative no app, em Meus dados.')
    aoConcluir(conta)
  }

  const formatado = digitos.replace(/^(\d{2})(\d{0,5})(\d{0,4}).*/, (_, a, b, c) => `(${a}) ${b}${c ? '-' + c : ''}`)

  return (
    <div className="totem-painel totem-identificar">
      <h1>Quer ganhar {pontosGanhos(total)} pontos?</h1>
      <p>Digite o celular da sua conta Raízes. Se preferir, pule esta etapa.</p>
      <output className="totem-visor" aria-live="polite">
        {digitos ? formatado : '(  )      -    '}
      </output>
      {erro && (
        <p className="aviso erro" role="alert">
          {erro}
        </p>
      )}
      <div className="totem-teclado">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'apagar', '0'].map((t) => (
          <button key={t} onClick={() => tecla(t)} aria-label={t === 'apagar' ? 'Apagar' : t}>
            {t === 'apagar' ? '⌫' : t}
          </button>
        ))}
        <button className="ok" onClick={buscar} disabled={digitos.length < 10}>
          OK
        </button>
      </div>
      <p className="totem-lgpd">
        Usamos o número só para encontrar sua conta e creditar os pontos deste pedido. Ele não fica salvo neste totem. Dica de teste: (81) 99876-5432.
      </p>
      <button className="botao secundario totem-botao" onClick={() => aoConcluir(null)}>
        Pular, seguir sem pontos
      </button>
    </div>
  )
}

function TelaPagamento({ pedido, cenario, despacharGlobal, aoAprovar, aoBalcao }) {
  const [metodo, setMetodo] = useState(null)
  const [fase, setFase] = useState('pronto')
  const [motivo, setMotivo] = useState('')
  const vivo = useRef(true)
  // reativa no remount do StrictMode (dev monta, desmonta e monta de novo)
  useEffect(() => {
    vivo.current = true
    return () => {
      vivo.current = false
    }
  }, [])

  async function pagar(m) {
    if (fase === 'enviando') return
    setMetodo(m)
    setFase('enviando')
    const r = await processarPagamento({ gateway: gatewayPadrao, pedido, metodo: m, cenario })
    despacharGlobal({ tipo: 'resultadoPagamento', pedidoId: pedido.id, metodo: m, resultado: r })
    if (!vivo.current) return
    setFase(r.estado)
    setMotivo(r.motivo ?? '')
    if (r.estado === 'aprovado') setTimeout(() => vivo.current && aoAprovar(), 1200)
  }

  function consultar() {
    const r = gatewayPadrao.consultar(pedido.id)
    if (r.status === 'aprovado') {
      despacharGlobal({ tipo: 'resultadoPagamento', pedidoId: pedido.id, metodo, resultado: { estado: 'aprovado', transacaoId: r.transacaoId } })
      setFase('aprovado')
      setTimeout(() => vivo.current && aoAprovar(), 1200)
    } else setMotivo('Ainda processando. Aguarde e toque de novo.')
  }

  return (
    <div className="totem-painel">
      <h1>Pagamento · {dinheiro(pedido.total)}</h1>
      {fase === 'pronto' || fase === 'recusado' || fase === 'indisponivel' ? (
        <>
          {fase === 'recusado' && (
            <p className="aviso erro" role="alert">
              Pagamento recusado. {motivo} Escolha outra forma.
            </p>
          )}
          {fase === 'indisponivel' && (
            <p className="aviso erro" role="alert">
              O serviço de pagamento está fora do ar. Nada foi cobrado. Tente de novo ou pague no balcão.
            </p>
          )}
          <div className="totem-escolhas">
            <button className="totem-escolha" onClick={() => pagar('maquininha')}>
              <span>Cartão na maquininha</span>
            </button>
            <button className="totem-escolha" onClick={() => pagar('pix')}>
              <span>Pix</span>
            </button>
            <button className="totem-escolha" onClick={aoBalcao}>
              <span>Pagar no balcão</span>
            </button>
          </div>
        </>
      ) : (
        <div className="totem-processando">
          {metodo === 'pix' && fase === 'enviando' && <QrFalso semente={pedido.id} />}
          {metodo === 'maquininha' && fase === 'enviando' && <p className="totem-chamada">Aproxime ou insira o cartão na maquininha ao lado</p>}
          <TrilhaPagamento fase={fase} />
          {fase === 'sem-resposta' && (
            <div className="aviso atencao">
              <p>O parceiro está demorando. Não pague de novo.</p>
              <button className="botao totem-botao azul" onClick={consultar}>
                Consultar pagamento
              </button>
              {motivo && <p>{motivo}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function TelaSenha({ pedido, conta, aoFinalizar }) {
  const [seg, setSeg] = useState(20)
  useEffect(() => {
    const t = setInterval(() => setSeg((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (seg <= 0) aoFinalizar()
  }, [seg, aoFinalizar])
  const pago = pedido.pagamento.estado === 'aprovado'
  return (
    <div className="totem-centro totem-senha">
      <p className="sobrelinha">{pago ? 'Pedido confirmado' : 'Pedido registrado'}</p>
      <h1>Sua senha</h1>
      <p className="codigo">{codigoRetirada(pedido.id)}</p>
      <p className="totem-chamada">{pago ? 'Acompanhe no painel e retire no balcão.' : `Vá ao caixa e pague ${dinheiro(pedido.total)} informando a senha.`}</p>
      {conta && pago && (
        <p>
          {conta.nome.split(' ')[0]}, você ganhou {pontosGanhos(pedido.total)} pontos.
        </p>
      )}
      <button className="botao totem-botao" onClick={aoFinalizar}>
        Concluir ({seg})
      </button>
    </div>
  )
}

export default function Totem() {
  const { estado, dispatch, opcoesDisponibilidade } = useApp()
  const [params] = useSearchParams()
  const unidade = buscarUnidade(params.get('unidade')) ?? UNIDADES[0]

  const [passo, setPasso] = useState('inicio')
  const [consumo, setConsumo] = useState('local')
  const [linhas, despachar] = useReducer(carrinhoReducer, [])
  const [aberto, setAberto] = useState(null)
  const [contaId, setContaId] = useState(null)
  const [pedidoId, setPedidoId] = useState(null)

  const pedido = estado.pedidos.find((p) => p.id === pedidoId)
  const conta = estado.contas.find((c) => c.id === contaId) ?? null

  const reiniciar = useCallback(() => {
    despachar({ tipo: 'limpar' })
    setAberto(null)
    setContaId(null)
    setPedidoId(null)
    setPasso('inicio')
  }, [])

  const { restante, continuar } = useInatividade({ ativo: passo !== 'inicio' && passo !== 'senha', aoExpirar: reiniciar })

  const fecharFolha = useCallback(() => setAberto(null), [])

  function criarPedido(contaEscolhida) {
    const id = novoIdPedido()
    const total = subtotal(linhas)
    dispatch({
      tipo: 'criarPedido',
      pedido: {
        id,
        criadoEm: Date.now(),
        canal: 'totem',
        unidadeId: unidade.id,
        tempoPreparoMin: unidade.tempoPreparoMin,
        contaId: contaEscolhida?.id ?? null,
        nomeChamada: contaEscolhida ? contaEscolhida.nome.split(' ')[0] : 'Senha',
        consumo,
        linhas,
        subtotal: total,
        descontos: 0,
        total,
        cupom: null,
        recompensaId: null,
        pagamento: { estado: 'pendente', tentativas: [] },
      },
    })
    setContaId(contaEscolhida?.id ?? null)
    setPedidoId(id)
    setPasso('pagamento')
  }

  const indice = PASSOS.indexOf(passo)

  return (
    <div className="totem">
      {passo === 'inicio' ? (
        <TelaInicio unidade={unidade} aoComecar={() => setPasso('consumo')} />
      ) : (
        <>
          <header className="totem-topo">
            <Selo className="totem-selo-p" />
            <ol className="totem-passos" aria-label="Etapas">
              {['Local', 'Cardápio', 'Revisão', 'Pontos', 'Pagamento'].map((n, i) => (
                <li key={n} className={i < indice ? 'feito' : i === indice ? 'atual' : ''} aria-current={i === indice ? 'step' : undefined}>
                  {n}
                </li>
              ))}
            </ol>
            {passo !== 'senha' && (
              <button className="totem-cancelar" onClick={reiniciar}>
                Cancelar
              </button>
            )}
          </header>
          <main className="totem-corpo">
            {passo === 'consumo' && (
              <TelaConsumo
                aoEscolher={(c) => {
                  setConsumo(c)
                  setPasso('cardapio')
                }}
              />
            )}
            {passo === 'cardapio' && <TelaCardapio unidade={unidade} linhas={linhas} opcoes={opcoesDisponibilidade} aoAbrir={setAberto} aoRevisar={() => setPasso('revisao')} />}
            {passo === 'revisao' && <TelaRevisao linhas={linhas} despachar={despachar} aoVoltar={() => setPasso('cardapio')} aoContinuar={() => setPasso('identificar')} />}
            {passo === 'identificar' && <TelaIdentificar contas={estado.contas} total={subtotal(linhas)} aoConcluir={criarPedido} />}
            {passo === 'pagamento' && pedido && (
              <TelaPagamento pedido={pedido} cenario={estado.demo.cenario} despacharGlobal={dispatch} aoAprovar={() => setPasso('senha')} aoBalcao={() => setPasso('senha')} />
            )}
            {passo === 'senha' && pedido && <TelaSenha pedido={pedido} conta={conta} aoFinalizar={reiniciar} />}
          </main>
        </>
      )}

      {aberto && (
        <FolhaItem
          item={aberto}
          unidade={unidade}
          className="folha-totem"
          aoFechar={fecharFolha}
          aoAdicionar={({ item, qtd, obs }) => {
            despachar({ tipo: 'adicionar', item, qtd, obs })
            setAberto(null)
          }}
        />
      )}

      {restante !== null && (
        <div className="fundo-modal totem-modal" role="alertdialog" aria-labelledby="inativo-titulo">
          <div className="folha folha-totem">
            <div className="folha-corpo" style={{ textAlign: 'center' }}>
              <h2 id="inativo-titulo">Ainda está aí?</h2>
              <p>Por segurança, vamos apagar este pedido e voltar ao início em</p>
              <p className="codigo">{restante}s</p>
              <button className="botao totem-botao cheio" onClick={continuar}>
                Continuar meu pedido
              </button>
            </div>
          </div>
        </div>
      )}

      <Link to="/demo" className="totem-sair">
        sair do modo totem
      </Link>
    </div>
  )
}
