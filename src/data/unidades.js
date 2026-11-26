// Unidades mockadas. "cozinha" define o que a loja consegue produzir:
// "completa" faz tudo; "reduzida" não tem forno nem fogão industrial.
// "estoque" lista só as exceções: item ausente = disponível, 0 = esgotado.
export const UNIDADES = [
  {
    id: 'recife-boa-viagem',
    nome: 'Boa Viagem',
    cidade: 'Recife',
    uf: 'PE',
    endereco: 'Av. Conselheiro Aguiar, 1200',
    cozinha: 'completa',
    horario: '6h às 22h',
    movimento: 'alto',
    tempoPreparoMin: 14,
    estoque: {},
    origem: true,
  },
  {
    id: 'caruaru-centro',
    nome: 'Centro',
    cidade: 'Caruaru',
    uf: 'PE',
    endereco: 'Rua da Matriz, 85',
    cozinha: 'completa',
    horario: '6h às 21h',
    movimento: 'medio',
    tempoPreparoMin: 10,
    estoque: { 'suco-caja': 0 },
  },
  {
    id: 'fortaleza-aldeota',
    nome: 'Aldeota',
    cidade: 'Fortaleza',
    uf: 'CE',
    endereco: 'Av. Dom Luís, 500',
    cozinha: 'completa',
    horario: '6h30 às 22h',
    movimento: 'medio',
    tempoPreparoMin: 12,
    estoque: { 'bolo-macaxeira': 0 },
  },
  {
    id: 'sp-paulista',
    nome: 'Paulista (quiosque)',
    cidade: 'São Paulo',
    uf: 'SP',
    endereco: 'Av. Paulista, 1578, piso térreo',
    cozinha: 'reduzida',
    horario: '7h às 20h',
    movimento: 'alto',
    tempoPreparoMin: 8,
    estoque: { 'tapioca-carne-sol': 0 },
  },
]

export function buscarUnidade(id) {
  return UNIDADES.find((u) => u.id === id) ?? null
}
