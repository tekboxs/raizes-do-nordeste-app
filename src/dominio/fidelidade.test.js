import { describe, it, expect } from 'vitest'
import { pontosGanhos, nivel, RECOMPENSAS, avaliarRecompensa } from './fidelidade'

describe('pontosGanhos', () => {
  it('1 ponto a cada R$ 1 pago, sem centavos', () => {
    expect(pontosGanhos(2899)).toBe(28)
    expect(pontosGanhos(0)).toBe(0)
  })
})

describe('nivel', () => {
  it('começa em Semente', () => {
    expect(nivel(0).nome).toBe('Semente')
  })
  it('vira Mandacaru com 300 pontos acumulados', () => {
    expect(nivel(299).nome).toBe('Semente')
    expect(nivel(300).nome).toBe('Mandacaru')
  })
  it('vira Sertão com 800 e mostra quanto falta para o próximo', () => {
    expect(nivel(800).nome).toBe('Sertão')
    expect(nivel(800).faltam).toBe(null)
    expect(nivel(100).faltam).toBe(200)
  })
})

describe('avaliarRecompensa', () => {
  const desconto5 = RECOMPENSAS.find((r) => r.id === 'desconto-5')
  const cafe = RECOMPENSAS.find((r) => r.id === 'cafe-gratis')

  it('recusa sem saldo suficiente', () => {
    const r = avaliarRecompensa(desconto5, { saldo: desconto5.custo - 1, linhas: [], consentiu: true })
    expect(r).toMatchObject({ ok: false })
    expect(r.erro).toMatch(/pontos/)
  })

  it('recusa sem consentimento do programa', () => {
    expect(avaliarRecompensa(desconto5, { saldo: 999, linhas: [], consentiu: false }).ok).toBe(false)
  })

  it('desconto fixo de R$ 5', () => {
    expect(avaliarRecompensa(desconto5, { saldo: 999, linhas: [], consentiu: true })).toEqual({ ok: true, desconto: 500 })
  })

  it('café grátis exige café no carrinho', () => {
    expect(avaliarRecompensa(cafe, { saldo: 999, linhas: [], consentiu: true }).ok).toBe(false)
  })

  it('café grátis desconta o preço de um café', () => {
    const linhas = [{ linhaId: 'cafe-coado', itemId: 'cafe-coado', qtd: 2, obs: '' }]
    expect(avaliarRecompensa(cafe, { saldo: 999, linhas, consentiu: true })).toEqual({ ok: true, desconto: 600 })
  })
})
