import { describe, it, expect } from 'vitest'
import { reducer, ESTADO_INICIAL, hashSenha } from './estado'

const pedidoBase = (extra = {}) => ({
  id: 'P1',
  canal: 'app',
  contaId: 'conta-demo',
  total: 4250,
  recompensaId: null,
  pagamento: { estado: 'pendente', tentativas: [] },
  ...extra,
})

function comPedido(extra) {
  return reducer({ ...ESTADO_INICIAL, contaId: 'conta-demo' }, { tipo: 'criarPedido', pedido: pedidoBase(extra) })
}

const conta = (e) => e.contas.find((c) => c.id === 'conta-demo')

describe('reducer: pagamento', () => {
  it('aprovação credita pontos para quem consentiu', () => {
    const e = reducer(comPedido(), { tipo: 'resultadoPagamento', pedidoId: 'P1', metodo: 'pix', resultado: { estado: 'aprovado', transacaoId: 'TX-1' } })
    expect(conta(e).pontos.saldo).toBe(230 + 42)
    expect(e.pedidos[0].pagamento.estado).toBe('aprovado')
  })

  it('sem consentimento do programa não credita pontos', () => {
    let e = comPedido()
    e = reducer(e, { tipo: 'alterarConsentimento', chave: 'fidelidade', ativo: false })
    e = reducer(e, { tipo: 'resultadoPagamento', pedidoId: 'P1', metodo: 'pix', resultado: { estado: 'aprovado' } })
    expect(conta(e).pontos.saldo).toBe(230)
  })

  it('recusa não mexe em pontos e mantém o carrinho', () => {
    let e = reducer(comPedido(), { tipo: 'carrinho', acao: { tipo: 'adicionar', item: { id: 'cafe-coado' }, qtd: 1 } })
    e = reducer(e, { tipo: 'resultadoPagamento', pedidoId: 'P1', metodo: 'credito', resultado: { estado: 'recusado', motivo: 'x' } })
    expect(conta(e).pontos.saldo).toBe(230)
    expect(e.carrinho).toHaveLength(1)
    expect(e.pedidos[0].pagamento.tentativas).toHaveLength(1)
  })

  it('resposta repetida depois de aprovado é ignorada (não credita duas vezes)', () => {
    const aprovar = { tipo: 'resultadoPagamento', pedidoId: 'P1', metodo: 'pix', resultado: { estado: 'aprovado' } }
    const e = reducer(reducer(comPedido(), aprovar), aprovar)
    expect(conta(e).pontos.saldo).toBe(272)
  })

  it('resgate de recompensa debita o custo na aprovação', () => {
    const e = reducer(comPedido({ recompensaId: 'cafe-gratis' }), {
      tipo: 'resultadoPagamento',
      pedidoId: 'P1',
      metodo: 'pix',
      resultado: { estado: 'aprovado' },
    })
    expect(conta(e).pontos.saldo).toBe(230 - 80 + 42)
  })
})

describe('reducer: LGPD', () => {
  it('revogar ofertas personalizadas apaga a data de nascimento e registra na auditoria', () => {
    const e = reducer({ ...ESTADO_INICIAL, contaId: 'conta-demo' }, { tipo: 'alterarConsentimento', chave: 'personalizacao', ativo: false })
    expect(conta(e).nascimento).toBe(null)
    expect(conta(e).auditoria.at(-1).acao).toMatch(/Revogou: ofertas personalizadas/)
  })

  it('cadastro sem consentimento de personalização não guarda nascimento', () => {
    const e = reducer(ESTADO_INICIAL, {
      tipo: 'cadastrar',
      dados: { nome: 'Ana', email: 'ANA@x.com', telefone: '(81) 90000-0000', nascimento: '2000-01-01' },
      consentimentos: { fidelidade: true, personalizacao: false, comunicacoes: false },
      senhaHash: 'h',
    })
    const nova = e.contas.at(-1)
    expect(nova.nascimento).toBe(null)
    expect(nova.email).toBe('ana@x.com')
    expect(e.contaId).toBe(nova.id)
  })

  it('excluir conta remove os dados e anonimiza os pedidos', () => {
    let e = comPedido({ nomeChamada: 'Maria' })
    e = reducer(e, { tipo: 'excluirConta' })
    expect(e.contas.find((c) => c.id === 'conta-demo')).toBeUndefined()
    expect(e.pedidos[0]).toMatchObject({ contaId: null, nomeChamada: 'Cliente' })
    expect(e.contaId).toBe(null)
  })
})

describe('hashSenha', () => {
  it('bate com o hash da conta de demonstração', async () => {
    expect(await hashSenha('Maria@Exemplo.com ', 'raizes2026')).toBe(ESTADO_INICIAL.contas[0].senhaHash)
  })
})

describe('reducer: retirada e cancelamento', () => {
  it('retirada de pedido sem conta apaga o nome de chamada', () => {
    let e = reducer(ESTADO_INICIAL, { tipo: 'criarPedido', pedido: pedidoBase({ contaId: null, nomeChamada: 'João' }) })
    e = reducer(e, { tipo: 'confirmarRetirada', pedidoId: 'P1' })
    expect(e.pedidos[0].nomeChamada).toBe('Cliente')
    expect(e.pedidos[0].retiradoEm).toBeTypeOf('number')
  })

  it('não cancela pedido já pago', () => {
    let e = comPedido()
    e = reducer(e, { tipo: 'resultadoPagamento', pedidoId: 'P1', metodo: 'pix', resultado: { estado: 'aprovado' } })
    e = reducer(e, { tipo: 'cancelarPedido', pedidoId: 'P1' })
    expect(e.pedidos[0].canceladoEm).toBeUndefined()
  })

  it('cancela pedido pendente', () => {
    const e = reducer(comPedido(), { tipo: 'cancelarPedido', pedidoId: 'P1' })
    expect(e.pedidos[0].canceladoEm).toBeTypeOf('number')
  })
})
