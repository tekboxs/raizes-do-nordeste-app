import { describe, it, expect } from 'vitest'
import { statusAtual, codigoRetirada, ETAPAS } from './pedido'

const pagoEm = new Date('2026-11-25T10:00:00').getTime()
const base = { id: 'P1', pagamento: { estado: 'aprovado', em: pagoEm }, tempoPreparoMin: 10 }
const min = 60 * 1000

describe('statusAtual', () => {
  it('sem pagamento aprovado fica aguardando pagamento', () => {
    expect(statusAtual({ ...base, pagamento: { estado: 'pendente' } }, pagoEm)).toBe('aguardando-pagamento')
  })

  it('pagamento recusado aparece como tal', () => {
    expect(statusAtual({ ...base, pagamento: { estado: 'recusado' } }, pagoEm)).toBe('pagamento-recusado')
  })

  it('logo depois do pagamento o pedido está recebido pela cozinha', () => {
    expect(statusAtual(base, pagoEm + 30 * 1000)).toBe('recebido')
  })

  it('entra em preparo depois de 1 minuto', () => {
    expect(statusAtual(base, pagoEm + 2 * min)).toBe('em-preparo')
  })

  it('fica pronto quando passa o tempo de preparo da unidade', () => {
    expect(statusAtual(base, pagoEm + 10 * min)).toBe('pronto')
  })

  it('a velocidade de demonstração acelera o relógio', () => {
    expect(statusAtual(base, pagoEm + 20 * 1000, 30)).toBe('pronto')
  })

  it('retirado e cancelado são finais', () => {
    expect(statusAtual({ ...base, retiradoEm: pagoEm + 1 }, pagoEm + 2)).toBe('retirado')
    expect(statusAtual({ ...base, canceladoEm: pagoEm + 1 }, pagoEm + 2)).toBe('cancelado')
  })

  it('as etapas visíveis estão em ordem', () => {
    expect(ETAPAS.map((e) => e.id)).toEqual(['aguardando-pagamento', 'recebido', 'em-preparo', 'pronto', 'retirado'])
  })
})

describe('codigoRetirada', () => {
  it('é estável e curto', () => {
    expect(codigoRetirada('abc123')).toBe(codigoRetirada('abc123'))
    expect(codigoRetirada('abc123')).toMatch(/^[A-Z]{2}-\d{3}$/)
  })
})
