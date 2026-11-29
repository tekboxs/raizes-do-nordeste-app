// O status do pedido é DERIVADO do tempo desde o pagamento aprovado.
// No sistema real ele viria do back-end (eventos da cozinha); aqui o relógio simula a cozinha.

export const ETAPAS = [
  { id: 'aguardando-pagamento', nome: 'Aguardando pagamento', texto: 'Estamos esperando a confirmação do parceiro de pagamento.' },
  { id: 'recebido', nome: 'Pedido recebido', texto: 'Pagamento confirmado. A cozinha já recebeu seu pedido.' },
  { id: 'em-preparo', nome: 'Em preparo', texto: 'Seu pedido está sendo preparado agora.' },
  { id: 'pronto', nome: 'Pronto para retirada', texto: 'Pode vir buscar! Mostre o código no balcão.' },
  { id: 'retirado', nome: 'Retirado', texto: 'Pedido entregue. Bom apetite!' },
]

const MIN = 60 * 1000
const INICIO_PREPARO_MIN = 1

export function statusAtual(pedido, agora = Date.now(), velocidade = 1) {
  if (pedido.canceladoEm) return 'cancelado'
  if (pedido.retiradoEm) return 'retirado'
  const pg = pedido.pagamento?.estado
  if (pg === 'recusado') return 'pagamento-recusado'
  if (pg !== 'aprovado') return 'aguardando-pagamento'
  const decorridoMin = ((agora - pedido.pagamento.em) * velocidade) / MIN
  if (decorridoMin < INICIO_PREPARO_MIN) return 'recebido'
  if (decorridoMin < pedido.tempoPreparoMin) return 'em-preparo'
  return 'pronto'
}

export function indiceEtapa(status) {
  return ETAPAS.findIndex((e) => e.id === status)
}

export function codigoRetirada(pedidoId) {
  let h = 0
  for (const c of pedidoId) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  return `${letras[h % letras.length]}${letras[(h >>> 5) % letras.length]}-${String(h % 1000).padStart(3, '0')}`
}

export function novoIdPedido() {
  return `RN${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`
}
