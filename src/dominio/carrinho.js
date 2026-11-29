import { buscarItem } from '../dados/cardapio'
import { CUPONS } from '../dados/promocoes'
import { disponibilidade } from './disponibilidade'

export const MAX_POR_LINHA = 20

const limitar = (n) => Math.max(0, Math.min(MAX_POR_LINHA, n))
const idDaLinha = (itemId, obs) => (obs ? `${itemId}::${obs}` : itemId)

export function carrinhoReducer(linhas, acao) {
  switch (acao.tipo) {
    case 'adicionar': {
      const obs = (acao.obs ?? '').trim()
      const linhaId = idDaLinha(acao.item.id, obs)
      const existente = linhas.find((l) => l.linhaId === linhaId)
      if (existente) {
        return linhas.map((l) => (l.linhaId === linhaId ? { ...l, qtd: limitar(l.qtd + acao.qtd) } : l))
      }
      return [...linhas, { linhaId, itemId: acao.item.id, qtd: limitar(acao.qtd), obs }]
    }
    case 'alterarQtd': {
      const qtd = limitar(acao.qtd)
      if (qtd === 0) return linhas.filter((l) => l.linhaId !== acao.linhaId)
      return linhas.map((l) => (l.linhaId === acao.linhaId ? { ...l, qtd } : l))
    }
    case 'remover':
      return linhas.filter((l) => l.linhaId !== acao.linhaId)
    case 'limpar':
      return []
    default:
      return linhas
  }
}

export function subtotal(linhas) {
  return linhas.reduce((soma, l) => soma + (buscarItem(l.itemId)?.preco ?? 0) * l.qtd, 0)
}

export function quantidadeTotal(linhas) {
  return linhas.reduce((soma, l) => soma + l.qtd, 0)
}

export function aplicarCupom(codigoDigitado, { subtotal: valor, logado = false, pedidosPagos = 0 }) {
  const codigo = (codigoDigitado ?? '').trim().toUpperCase()
  const cupom = CUPONS[codigo]
  if (!cupom) return { ok: false, erro: 'Cupom não encontrado. Confira o código.' }
  if (cupom.exigeConta && !logado) return { ok: false, erro: 'Este cupom é para quem tem conta. Entre ou crie a sua.' }
  if (cupom.somentePrimeiroPedido && pedidosPagos > 0) return { ok: false, erro: 'Este cupom vale só no primeiro pedido.' }
  if (cupom.minimo && valor < cupom.minimo) {
    return { ok: false, erro: `Pedido mínimo de R$ ${cupom.minimo / 100} para este cupom.` }
  }
  const desconto = cupom.tipo === 'percentual' ? Math.floor((valor * cupom.valor) / 100) : cupom.valor
  return { ok: true, desconto: Math.min(desconto, valor), codigo }
}

export function calcularTotais({ subtotal: valor, descontoCupom = 0, descontoRecompensa = 0 }) {
  const descontos = Math.min(valor, descontoCupom + descontoRecompensa)
  return { subtotal: valor, descontos, total: valor - descontos }
}

export function linhasIndisponiveis(linhas, unidade, opcoes) {
  return linhas
    .map((linha) => ({ linha, ...disponibilidade(buscarItem(linha.itemId), unidade, opcoes) }))
    .filter((r) => !r.disponivel)
    .map(({ linha, motivo }) => ({ linha, motivo }))
}
