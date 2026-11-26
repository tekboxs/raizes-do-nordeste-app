import { useApp } from './AppProvider'
import { aplicarCupom, calcularTotais, linhasIndisponiveis, subtotal } from '../domain/carrinho'
import { avaliarRecompensa, RECOMPENSAS } from '../domain/fidelidade'

// Tudo que a tela precisa saber sobre a sacola do app, já calculado.
export function useSacola() {
  const { estado, unidade, conta, opcoesDisponibilidade } = useApp()
  const linhas = estado.carrinho
  const valor = subtotal(linhas)

  const cupom = estado.cupom ? aplicarCupom(estado.cupom.codigo, { subtotal: valor, logado: !!conta, pedidosPagos: conta?.pedidosPagos ?? 0 }) : null

  const recompensa = RECOMPENSAS.find((r) => r.id === estado.recompensaId) ?? null
  const resgate =
    recompensa && conta
      ? avaliarRecompensa(recompensa, { saldo: conta.pontos.saldo, linhas, consentiu: conta.consentimentos.fidelidade.ativo })
      : null

  const totais = calcularTotais({
    subtotal: valor,
    descontoCupom: cupom?.ok ? cupom.desconto : 0,
    descontoRecompensa: resgate?.ok ? resgate.desconto : 0,
  })

  const problemas = linhasIndisponiveis(linhas, unidade, opcoesDisponibilidade)

  return { linhas, cupom, recompensa, resgate, totais, problemas, vazia: linhas.length === 0 }
}
