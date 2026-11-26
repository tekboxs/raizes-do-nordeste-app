// Parceiro de pagamento SIMULADO. A Raízes não processa pagamento: só solicita,
// recebe a resposta, registra e atualiza o pedido. Nenhum dado de cartão sai do navegador.
//
// Cenários (escolhidos no painel de demonstração):
//   aprovado     responde aprovado depois da latência
//   recusado     responde recusado (ex.: saldo insuficiente)
//   demora       o parceiro aprova, mas só depois do tempo limite do app
//   indisponivel o serviço não responde (erro de rede / 503)

export const CENARIOS = {
  aprovado: 'Aprovado',
  recusado: 'Recusado pelo emissor',
  demora: 'Parceiro demora a responder',
  indisponivel: 'Serviço de pagamento fora do ar',
}

const MOTIVOS_RECUSA = {
  credito: 'O emissor do cartão recusou a transação.',
  debito: 'Saldo insuficiente na conta.',
  pix: 'O Pix expirou antes da confirmação.',
  carteira: 'A carteira digital não autorizou o pagamento.',
}

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

export function criarGatewaySimulado({ latenciaMs = 1800, demoraMs = 15000 } = {}) {
  const registros = new Map() // pedidoId -> { status, transacaoId, motivo }
  const emAndamento = new Map() // pedidoId -> Promise
  let totalCobrancas = 0
  let seq = 0

  async function executar({ pedidoId, metodo, cenario }) {
    if (cenario === 'indisponivel') {
      await esperar(latenciaMs)
      throw new Error('indisponivel')
    }
    await esperar(cenario === 'demora' ? demoraMs : latenciaMs)
    const transacaoId = `TX-${Date.now().toString(36).toUpperCase()}-${++seq}`
    const resultado =
      cenario === 'recusado'
        ? { status: 'recusado', transacaoId, motivo: MOTIVOS_RECUSA[metodo] ?? 'Pagamento não autorizado.' }
        : { status: 'aprovado', transacaoId }
    if (resultado.status === 'aprovado') totalCobrancas++
    registros.set(pedidoId, resultado)
    return resultado
  }

  return {
    solicitar(req) {
      const anterior = registros.get(req.pedidoId)
      if (anterior?.status === 'aprovado') return Promise.resolve(anterior)
      if (emAndamento.has(req.pedidoId)) return emAndamento.get(req.pedidoId)
      const p = executar(req).finally(() => emAndamento.delete(req.pedidoId))
      emAndamento.set(req.pedidoId, p)
      return p
    },
    consultar(pedidoId) {
      if (emAndamento.has(pedidoId)) return { status: 'processando' }
      return registros.get(pedidoId) ?? { status: 'desconhecido' }
    },
    cobrancas: () => totalCobrancas,
  }
}

// Lado do app: envia, espera até timeoutMs e traduz a resposta em um estado da interface.
export async function processarPagamento({ gateway, pedido, metodo, cenario, timeoutMs = 8000 }) {
  const solicitacao = gateway
    .solicitar({ pedidoId: pedido.id, valor: pedido.total, metodo, cenario })
    .then((r) => (r.status === 'aprovado' ? { estado: 'aprovado', transacaoId: r.transacaoId } : { estado: 'recusado', motivo: r.motivo }))
    .catch(() => ({ estado: 'indisponivel' }))
  const limite = esperar(timeoutMs).then(() => ({ estado: 'sem-resposta' }))
  return Promise.race([solicitacao, limite])
}

// Instância única usada pela interface (vive enquanto a aba estiver aberta).
export const gatewayPadrao = criarGatewaySimulado()
