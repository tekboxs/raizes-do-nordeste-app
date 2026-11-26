const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const dinheiro = (centavos) => brl.format(centavos / 100)

export const dataHora = (valor) =>
  new Date(valor).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const METODOS = {
  pix: 'Pix',
  credito: 'Cartão de crédito',
  debito: 'Cartão de débito',
  carteira: 'Carteira digital',
  maquininha: 'Cartão na maquininha',
}
