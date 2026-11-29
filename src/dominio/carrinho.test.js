import { describe, it, expect } from 'vitest'
import { carrinhoReducer, subtotal, aplicarCupom, calcularTotais, linhasIndisponiveis } from './carrinho'
import { buscarItem } from '../dados/cardapio'
import { buscarUnidade } from '../dados/unidades'

const cafe = buscarItem('cafe-coado') // 600
const cuscuz = buscarItem('cuscuz-ovo') // 1600

function com(...acoes) {
  return acoes.reduce(carrinhoReducer, [])
}

describe('carrinhoReducer', () => {
  it('adiciona item com quantidade', () => {
    const c = com({ tipo: 'adicionar', item: cafe, qtd: 2 })
    expect(c).toEqual([{ linhaId: 'cafe-coado', itemId: 'cafe-coado', qtd: 2, obs: '' }])
  })

  it('soma quantidade quando o mesmo item e a mesma observação já estão no carrinho', () => {
    const c = com({ tipo: 'adicionar', item: cafe, qtd: 1 }, { tipo: 'adicionar', item: cafe, qtd: 2 })
    expect(c).toHaveLength(1)
    expect(c[0].qtd).toBe(3)
  })

  it('observação diferente vira outra linha', () => {
    const c = com(
      { tipo: 'adicionar', item: cafe, qtd: 1 },
      { tipo: 'adicionar', item: cafe, qtd: 1, obs: 'sem açúcar' },
    )
    expect(c).toHaveLength(2)
  })

  it('limita a 20 unidades por linha', () => {
    const c = com({ tipo: 'adicionar', item: cafe, qtd: 15 }, { tipo: 'adicionar', item: cafe, qtd: 15 })
    expect(c[0].qtd).toBe(20)
  })

  it('alterar quantidade para zero remove a linha', () => {
    const c = com({ tipo: 'adicionar', item: cafe, qtd: 1 }, { tipo: 'alterarQtd', linhaId: 'cafe-coado', qtd: 0 })
    expect(c).toEqual([])
  })

  it('limpar esvazia o carrinho', () => {
    expect(com({ tipo: 'adicionar', item: cafe, qtd: 1 }, { tipo: 'limpar' })).toEqual([])
  })
})

describe('subtotal', () => {
  it('soma preço x quantidade em centavos', () => {
    const c = com({ tipo: 'adicionar', item: cafe, qtd: 2 }, { tipo: 'adicionar', item: cuscuz, qtd: 1 })
    expect(subtotal(c)).toBe(2800)
  })
})

describe('aplicarCupom', () => {
  it('cupom inexistente retorna erro', () => {
    expect(aplicarCupom('XPTO', { subtotal: 5000 })).toMatchObject({ ok: false })
  })

  it('aceita código em minúsculas e com espaços', () => {
    expect(aplicarCupom('  cuscuz5 ', { subtotal: 3000 })).toEqual({ ok: true, desconto: 500, codigo: 'CUSCUZ5' })
  })

  it('CUSCUZ5 exige pedido mínimo de R$ 30', () => {
    const r = aplicarCupom('CUSCUZ5', { subtotal: 2999 })
    expect(r.ok).toBe(false)
    expect(r.erro).toMatch(/30/)
  })

  it('BEMVINDO10 exige conta', () => {
    expect(aplicarCupom('BEMVINDO10', { subtotal: 5000, logado: false }).ok).toBe(false)
  })

  it('BEMVINDO10 só vale no primeiro pedido', () => {
    expect(aplicarCupom('BEMVINDO10', { subtotal: 5000, logado: true, pedidosPagos: 1 }).ok).toBe(false)
  })

  it('BEMVINDO10 dá 10% arredondado para baixo', () => {
    expect(aplicarCupom('BEMVINDO10', { subtotal: 2995, logado: true, pedidosPagos: 0 })).toEqual({
      ok: true,
      desconto: 299,
      codigo: 'BEMVINDO10',
    })
  })
})

describe('calcularTotais', () => {
  it('nunca deixa o total negativo', () => {
    const t = calcularTotais({ subtotal: 400, descontoCupom: 500, descontoRecompensa: 0 })
    expect(t.total).toBe(0)
  })

  it('soma os dois descontos', () => {
    const t = calcularTotais({ subtotal: 5000, descontoCupom: 500, descontoRecompensa: 600 })
    expect(t).toEqual({ subtotal: 5000, descontos: 1100, total: 3900 })
  })
})

describe('linhasIndisponiveis', () => {
  it('aponta itens que a nova unidade não oferece', () => {
    const c = com({ tipo: 'adicionar', item: buscarItem('baiao-de-dois'), qtd: 1 }, { tipo: 'adicionar', item: cafe, qtd: 1 })
    const r = linhasIndisponiveis(c, buscarUnidade('sp-paulista'), { data: new Date('2026-11-25') })
    expect(r.map((x) => x.linha.itemId)).toEqual(['baiao-de-dois'])
    expect(r[0].motivo).toBe('cozinha')
  })
})
