const comVolta = (rota) => (voltar) => (voltar ? `${rota}?voltar=${encodeURIComponent(voltar)}` : rota)

export const ROTAS = {
  inicio: '/',
  unidades: '/unidades',
  cardapio: '/cardapio',
  carrinho: '/carrinho',
  entrar: comVolta('/entrar'),
  cadastro: comVolta('/cadastro'),
  pagamento: (id) => `/pagamento/${id}`,
  pedido: (id) => `/pedido/${id}`,
  pedidos: '/pedidos',
  fidelidade: '/fidelidade',
  privacidade: '/privacidade',
  politica: '/politica',
  demo: '/demo',
  creditos: '/creditos',
  totem: '/totem',
}
