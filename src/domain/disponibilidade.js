// Regra única de disponibilidade usada por todos os canais (app, web e totem).
// Ordem das checagens: unidade > cozinha > época > estoque. A primeira que falha é o motivo exibido.

export function ehPeriodoJunino(data) {
  const mes = data.getMonth() // 0 = janeiro
  return mes === 5 || mes === 6
}

export const TEXTO_MOTIVO = {
  'sem-unidade': 'Escolha uma unidade para ver o cardápio',
  cozinha: 'Não é preparado nesta unidade',
  epoca: 'Só no período de São João',
  esgotado: 'Esgotado nesta unidade hoje',
}

export function disponibilidade(item, unidade, { data = new Date(), simularSaoJoao = false } = {}) {
  if (!unidade) return { disponivel: false, motivo: 'sem-unidade' }
  if (item.requerCozinhaCompleta && unidade.cozinha !== 'completa') return { disponivel: false, motivo: 'cozinha' }
  if (item.sazonal === 'junino' && !simularSaoJoao && !ehPeriodoJunino(data)) return { disponivel: false, motivo: 'epoca' }
  if (unidade.estoque?.[item.id] === 0) return { disponivel: false, motivo: 'esgotado' }
  return { disponivel: true, motivo: null }
}
