import { describe, it, expect } from 'vitest'
import { disponibilidade, ehPeriodoJunino } from './disponibilidade'
import { buscarItem } from '../dados/cardapio'
import { buscarUnidade } from '../dados/unidades'

const novembro = new Date('2026-11-25T10:00:00')
const junho = new Date('2026-06-20T10:00:00')

describe('ehPeriodoJunino', () => {
  it('vale em junho e julho', () => {
    expect(ehPeriodoJunino(junho)).toBe(true)
    expect(ehPeriodoJunino(new Date('2026-07-31T23:00:00'))).toBe(true)
  })
  it('não vale fora de junho e julho', () => {
    expect(ehPeriodoJunino(novembro)).toBe(false)
    expect(ehPeriodoJunino(new Date('2026-05-31T23:00:00'))).toBe(false)
  })
})

describe('disponibilidade', () => {
  const recife = buscarUnidade('recife-boa-viagem')
  const paulista = buscarUnidade('sp-paulista')

  it('item comum em unidade completa está disponível', () => {
    expect(disponibilidade(buscarItem('cuscuz-ovo'), recife, { data: novembro })).toEqual({
      disponivel: true,
      motivo: null,
    })
  })

  it('item que exige cozinha completa fica indisponível no quiosque', () => {
    const r = disponibilidade(buscarItem('baiao-de-dois'), paulista, { data: novembro })
    expect(r.disponivel).toBe(false)
    expect(r.motivo).toBe('cozinha')
  })

  it('item junino fica fora de época em novembro', () => {
    const r = disponibilidade(buscarItem('canjica'), recife, { data: novembro })
    expect(r).toMatchObject({ disponivel: false, motivo: 'epoca' })
  })

  it('item junino aparece em junho', () => {
    expect(disponibilidade(buscarItem('canjica'), recife, { data: junho }).disponivel).toBe(true)
  })

  it('a simulação de São João libera item junino fora de época', () => {
    const r = disponibilidade(buscarItem('canjica'), recife, { data: novembro, simularSaoJoao: true })
    expect(r.disponivel).toBe(true)
  })

  it('estoque zerado na unidade deixa o item esgotado', () => {
    const r = disponibilidade(buscarItem('tapioca-carne-sol'), paulista, { data: novembro })
    expect(r).toMatchObject({ disponivel: false, motivo: 'esgotado' })
  })

  it('falta de cozinha tem prioridade sobre época', () => {
    const r = disponibilidade(buscarItem('pamonha'), paulista, { data: novembro })
    expect(r.motivo).toBe('cozinha')
  })

  it('sem unidade escolhida nada está disponível', () => {
    expect(disponibilidade(buscarItem('cafe-coado'), null, { data: novembro }).motivo).toBe('sem-unidade')
  })
})
