import { buscarItem } from '../data/cardapio'

export const NIVEIS = [
  { nome: 'Semente', minimo: 0, beneficio: '1 ponto por real' },
  { nome: 'Mandacaru', minimo: 300, beneficio: 'Café grátis no aniversário' },
  { nome: 'Sertão', minimo: 800, beneficio: 'Pontos em dobro às terças' },
]

export const RECOMPENSAS = [
  { id: 'cafe-gratis', nome: 'Café coado por nossa conta', custo: 80, exigeItem: 'cafe-coado' },
  { id: 'desconto-5', nome: 'R$ 5 de desconto', custo: 120, desconto: 500 },
  { id: 'desconto-15', nome: 'R$ 15 de desconto', custo: 300, desconto: 1500 },
]

export function pontosGanhos(totalPagoCentavos) {
  return Math.floor(totalPagoCentavos / 100)
}

// "acumulados" = tudo que já ganhou (não diminui ao resgatar), define o nível.
export function nivel(acumulados) {
  const idx = NIVEIS.findLastIndex((n) => acumulados >= n.minimo)
  const atual = NIVEIS[idx]
  const proximo = NIVEIS[idx + 1] ?? null
  return { ...atual, proximo: proximo?.nome ?? null, faltam: proximo ? proximo.minimo - acumulados : null }
}

export function avaliarRecompensa(recompensa, { saldo, linhas, consentiu }) {
  if (!consentiu) return { ok: false, erro: 'Ative o programa de fidelidade para usar pontos.' }
  if (saldo < recompensa.custo) return { ok: false, erro: `Faltam ${recompensa.custo - saldo} pontos.` }
  if (recompensa.exigeItem) {
    const tem = linhas.some((l) => l.itemId === recompensa.exigeItem)
    const item = buscarItem(recompensa.exigeItem)
    if (!tem) return { ok: false, erro: `Adicione ${item.nome.toLowerCase()} ao carrinho para usar.` }
    return { ok: true, desconto: item.preco }
  }
  return { ok: true, desconto: recompensa.desconto }
}
