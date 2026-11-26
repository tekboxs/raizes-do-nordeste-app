// Campanhas e cupons mockados.
export const CUPONS = {
  BEMVINDO10: {
    codigo: 'BEMVINDO10',
    descricao: '10% no primeiro pedido com cadastro',
    tipo: 'percentual',
    valor: 10,
    exigeConta: true,
    somentePrimeiroPedido: true,
  },
  CUSCUZ5: {
    codigo: 'CUSCUZ5',
    descricao: 'R$ 5 de desconto em pedidos a partir de R$ 30',
    tipo: 'fixo',
    valor: 500,
    minimo: 3000,
  },
}

export const CAMPANHAS = [
  {
    id: 'cafe-sertanejo',
    titulo: 'Café da manhã sertanejo',
    texto: 'Cuscuz com ovo + café coado. Use o cupom CUSCUZ5 a partir de R$ 30.',
    cor: 'acafrao',
  },
  {
    id: 'primeiro-pedido',
    titulo: 'Primeira vez por aqui?',
    texto: 'Crie sua conta e ganhe 10% no primeiro pedido com BEMVINDO10.',
    cor: 'terracota',
  },
]

// Campanha segmentada: só aparece para quem consentiu com ofertas personalizadas.
export const OFERTA_PERSONALIZADA = {
  id: 'terca-do-cafe',
  titulo: 'Sua terça tem café em dobro',
  texto: 'Pelo seu histórico, você pede café de manhã. Na terça, os pontos do café valem em dobro.',
}
