import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { criarGatewaySimulado, processarPagamento } from './pagamento'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const pedido = { id: 'P1', total: 3000 }

async function rodar(promise, ms = 30000) {
  await vi.advanceTimersByTimeAsync(ms)
  return promise
}

describe('processarPagamento', () => {
  it('aprovado devolve a transação do parceiro', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1500 })
    const r = await rodar(processarPagamento({ gateway: gw, pedido, metodo: 'pix', cenario: 'aprovado' }))
    expect(r.estado).toBe('aprovado')
    expect(r.transacaoId).toMatch(/^TX-/)
  })

  it('recusado devolve o motivo', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1500 })
    const r = await rodar(processarPagamento({ gateway: gw, pedido, metodo: 'credito', cenario: 'recusado' }))
    expect(r).toMatchObject({ estado: 'recusado' })
    expect(r.motivo).toBeTruthy()
  })

  it('serviço fora do ar vira estado indisponivel', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1500 })
    const r = await rodar(processarPagamento({ gateway: gw, pedido, metodo: 'pix', cenario: 'indisponivel' }))
    expect(r.estado).toBe('indisponivel')
  })

  it('demora acima do limite vira sem-resposta, sem marcar como pago', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1500 })
    const r = await rodar(processarPagamento({ gateway: gw, pedido, metodo: 'pix', cenario: 'demora', timeoutMs: 8000 }), 9000)
    expect(r.estado).toBe('sem-resposta')
  })

  it('depois da demora, consultar devolve o resultado que o parceiro registrou', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1500 })
    await rodar(processarPagamento({ gateway: gw, pedido, metodo: 'pix', cenario: 'demora', timeoutMs: 8000 }), 9000)
    await vi.advanceTimersByTimeAsync(20000)
    expect(gw.consultar('P1')).toMatchObject({ status: 'aprovado' })
  })
})

describe('idempotência do gateway', () => {
  it('pedido já aprovado não é cobrado de novo', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1000 })
    const a = await rodar(gw.solicitar({ pedidoId: 'P2', valor: 1000, metodo: 'pix', cenario: 'aprovado' }))
    const b = await rodar(gw.solicitar({ pedidoId: 'P2', valor: 1000, metodo: 'pix', cenario: 'aprovado' }))
    expect(b.transacaoId).toBe(a.transacaoId)
    expect(gw.cobrancas()).toBe(1)
  })

  it('duplo clique enquanto processa reaproveita a mesma solicitação', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1000 })
    const p1 = gw.solicitar({ pedidoId: 'P3', valor: 1000, metodo: 'pix', cenario: 'aprovado' })
    const p2 = gw.solicitar({ pedidoId: 'P3', valor: 1000, metodo: 'pix', cenario: 'aprovado' })
    await vi.advanceTimersByTimeAsync(2000)
    expect((await p1).transacaoId).toBe((await p2).transacaoId)
    expect(gw.cobrancas()).toBe(1)
  })

  it('depois de recusa, nova tentativa é permitida', async () => {
    const gw = criarGatewaySimulado({ latenciaMs: 1000 })
    await rodar(gw.solicitar({ pedidoId: 'P4', valor: 1000, metodo: 'credito', cenario: 'recusado' }))
    const r = await rodar(gw.solicitar({ pedidoId: 'P4', valor: 1000, metodo: 'pix', cenario: 'aprovado' }))
    expect(r.status).toBe('aprovado')
  })
})
