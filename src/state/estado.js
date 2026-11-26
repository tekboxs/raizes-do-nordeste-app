// Estado global da aplicação (puro, sem React). Tudo é mockado e fica no navegador.
import { carrinhoReducer } from '../domain/carrinho'
import { pontosGanhos, RECOMPENSAS } from '../domain/fidelidade'

export const CHAVE_STORAGE = 'raizes-do-nordeste:v1'

const agoraISO = () => new Date().toISOString()

// Conta de demonstração: maria@exemplo.com / raizes2026 (hash SHA-256 de "email:senha").
const CONTA_DEMO = {
  id: 'conta-demo',
  nome: 'Maria do Socorro',
  email: 'maria@exemplo.com',
  telefone: '(81) 99876-5432',
  nascimento: '1990-06-24',
  senhaHash: '809a48928bfff7579c89c014ec5ac911f46edf2f39f330338f67a9d63760699e',
  criadoEm: '2026-03-02T09:12:00.000Z',
  consentimentos: {
    termos: { ativo: true, em: '2026-03-02T09:12:00.000Z' },
    fidelidade: { ativo: true, em: '2026-03-02T09:12:00.000Z' },
    personalizacao: { ativo: true, em: '2026-03-02T09:12:00.000Z' },
    comunicacoes: { ativo: false, em: null },
  },
  pontos: {
    saldo: 230,
    acumulados: 310,
    historico: [
      { em: '2026-10-30T08:10:00.000Z', delta: 42, motivo: 'Pedido em Boa Viagem' },
      { em: '2026-11-05T07:40:00.000Z', delta: -80, motivo: 'Resgate: café coado por nossa conta' },
    ],
  },
  pedidosPagos: 6,
  auditoria: [{ em: '2026-03-02T09:12:00.000Z', acao: 'Conta criada com consentimento de termos, fidelidade e ofertas personalizadas' }],
}

export const ESTADO_INICIAL = {
  unidadeId: null,
  carrinho: [],
  cupom: null, // { codigo }
  recompensaId: null,
  contas: [CONTA_DEMO],
  contaId: null,
  pedidos: [],
  cookies: null, // null = ainda não respondeu o aviso; 'essenciais' | 'todos'
  demo: { cenario: 'aprovado', saoJoao: false, velocidade: 30 },
}

const comAuditoria = (conta, acao) => ({ ...conta, auditoria: [...conta.auditoria, { em: agoraISO(), acao }] })

function atualizarConta(estado, contaId, fn) {
  return { ...estado, contas: estado.contas.map((c) => (c.id === contaId ? fn(c) : c)) }
}

const NOMES_CONSENTIMENTO = {
  fidelidade: 'programa de fidelidade',
  personalizacao: 'ofertas personalizadas',
  comunicacoes: 'comunicações de marketing',
}

export function reducer(estado, acao) {
  switch (acao.tipo) {
    case 'escolherUnidade':
      return { ...estado, unidadeId: acao.unidadeId }

    case 'carrinho':
      return { ...estado, carrinho: carrinhoReducer(estado.carrinho, acao.acao) }

    case 'definirCupom':
      return { ...estado, cupom: acao.cupom }

    case 'definirRecompensa':
      return { ...estado, recompensaId: acao.recompensaId }

    case 'responderCookies':
      return { ...estado, cookies: acao.escolha }

    case 'demo':
      return { ...estado, demo: { ...estado.demo, ...acao.mudancas } }

    case 'cadastrar': {
      const em = agoraISO()
      const c = acao.consentimentos
      const conta = {
        id: `conta-${Date.now().toString(36)}`,
        nome: acao.dados.nome.trim(),
        email: acao.dados.email.trim().toLowerCase(),
        telefone: acao.dados.telefone,
        // minimização: data de nascimento só fica guardada se houve consentimento para ofertas personalizadas
        nascimento: c.personalizacao ? acao.dados.nascimento || null : null,
        senhaHash: acao.senhaHash,
        criadoEm: em,
        consentimentos: {
          termos: { ativo: true, em },
          fidelidade: { ativo: !!c.fidelidade, em: c.fidelidade ? em : null },
          personalizacao: { ativo: !!c.personalizacao, em: c.personalizacao ? em : null },
          comunicacoes: { ativo: !!c.comunicacoes, em: c.comunicacoes ? em : null },
        },
        pontos: { saldo: 0, acumulados: 0, historico: [] },
        pedidosPagos: 0,
        auditoria: [{ em, acao: 'Conta criada; termos aceitos' }],
      }
      return { ...estado, contas: [...estado.contas, conta], contaId: conta.id }
    }

    case 'entrar':
      return atualizarConta({ ...estado, contaId: acao.contaId }, acao.contaId, (c) => comAuditoria(c, 'Login realizado'))

    case 'sair':
      return { ...estado, contaId: null, recompensaId: null, cupom: null }

    case 'alterarConsentimento': {
      const { chave, ativo } = acao
      return atualizarConta(estado, estado.contaId, (c) => {
        const atualizada = {
          ...c,
          consentimentos: { ...c.consentimentos, [chave]: { ativo, em: agoraISO() } },
          // revogar ofertas personalizadas apaga a data de nascimento (só servia para isso)
          nascimento: chave === 'personalizacao' && !ativo ? null : c.nascimento,
        }
        return comAuditoria(atualizada, `${ativo ? 'Consentiu' : 'Revogou'}: ${NOMES_CONSENTIMENTO[chave]}`)
      })
    }

    case 'registrarAcesso':
      return atualizarConta(estado, estado.contaId, (c) => comAuditoria(c, acao.descricao))

    case 'excluirConta':
      return {
        ...estado,
        contas: estado.contas.filter((c) => c.id !== estado.contaId),
        // pedidos ficam (obrigação fiscal), mas desvinculados e anonimizados
        pedidos: estado.pedidos.map((p) => (p.contaId === estado.contaId ? { ...p, contaId: null, nomeChamada: 'Cliente' } : p)),
        contaId: null,
        recompensaId: null,
        cupom: null,
      }

    case 'criarPedido':
      return { ...estado, pedidos: [acao.pedido, ...estado.pedidos] }

    case 'resultadoPagamento': {
      const { pedidoId, resultado, metodo } = acao
      const pedido = estado.pedidos.find((p) => p.id === pedidoId)
      if (!pedido || pedido.pagamento.estado === 'aprovado') return estado
      const em = Date.now()
      const tentativa = { em, metodo, resultado: resultado.estado, motivo: resultado.motivo ?? null }
      const estadoPg = resultado.estado === 'aprovado' ? 'aprovado' : resultado.estado === 'recusado' ? 'recusado' : 'pendente'
      const pagamento = {
        ...pedido.pagamento,
        estado: estadoPg,
        metodo,
        transacaoId: resultado.transacaoId ?? pedido.pagamento.transacaoId ?? null,
        em: estadoPg === 'aprovado' ? em : pedido.pagamento.em,
        tentativas: [...pedido.pagamento.tentativas, tentativa],
      }
      let novo = { ...estado, pedidos: estado.pedidos.map((p) => (p.id === pedidoId ? { ...p, pagamento } : p)) }
      if (estadoPg !== 'aprovado') return novo

      // pagamento aprovado: limpa carrinho do canal e credita/debita pontos
      if (pedido.canal === 'app') novo = { ...novo, carrinho: [], cupom: null, recompensaId: null }
      if (!pedido.contaId) return novo
      return atualizarConta(novo, pedido.contaId, (c) => {
        const historico = [...c.pontos.historico]
        let { saldo, acumulados } = c.pontos
        const recompensa = RECOMPENSAS.find((r) => r.id === pedido.recompensaId)
        if (recompensa) {
          saldo -= recompensa.custo
          historico.push({ em: new Date(em).toISOString(), delta: -recompensa.custo, motivo: `Resgate: ${recompensa.nome.toLowerCase()}` })
        }
        if (c.consentimentos.fidelidade.ativo) {
          const ganho = pontosGanhos(pedido.total)
          saldo += ganho
          acumulados += ganho
          historico.push({ em: new Date(em).toISOString(), delta: ganho, motivo: `Pedido ${pedido.id}` })
        }
        return { ...c, pedidosPagos: c.pedidosPagos + 1, pontos: { saldo, acumulados, historico } }
      })
    }

    case 'confirmarRetirada':
      // pedido sem conta: o nome para chamada só servia até a retirada
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) =>
          p.id === acao.pedidoId ? { ...p, retiradoEm: Date.now(), nomeChamada: p.contaId ? p.nomeChamada : 'Cliente' } : p,
        ),
      }

    case 'cancelarPedido':
      return {
        ...estado,
        pedidos: estado.pedidos.map((p) => (p.id === acao.pedidoId && p.pagamento.estado !== 'aprovado' ? { ...p, canceladoEm: Date.now() } : p)),
      }

    case 'resetarDemo':
      return { ...ESTADO_INICIAL, cookies: estado.cookies }

    default:
      return estado
  }
}

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE)
    if (!bruto) return ESTADO_INICIAL
    return { ...ESTADO_INICIAL, ...JSON.parse(bruto) }
  } catch {
    return ESTADO_INICIAL
  }
}

export function salvar(estado) {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado))
  } catch {
    // navegação privada ou armazenamento bloqueado: segue funcionando só em memória
  }
}

export async function hashSenha(email, senha) {
  const dados = new TextEncoder().encode(`${email.trim().toLowerCase()}:${senha}`)
  const buf = await crypto.subtle.digest('SHA-256', dados)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
