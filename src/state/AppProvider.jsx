import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { reducer, carregar, salvar } from './estado'
import { buscarUnidade } from '../data/unidades'

const Ctx = createContext(null)

export function AppProvider({ children, estadoInicial }) {
  const [estado, dispatch] = useReducer(reducer, estadoInicial, (e) => e ?? carregar())

  useEffect(() => {
    salvar(estado)
  }, [estado])

  const valor = useMemo(() => {
    const conta = estado.contas.find((c) => c.id === estado.contaId) ?? null
    return {
      estado,
      dispatch,
      unidade: buscarUnidade(estado.unidadeId),
      conta,
      opcoesDisponibilidade: { data: new Date(), simularSaoJoao: estado.demo.saoJoao },
    }
  }, [estado])

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function useApp() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp fora do AppProvider')
  return v
}

// Relógio que re-renderiza a cada intervalo (status do pedido "ao vivo").
export function useAgora(intervaloMs = 1000) {
  const [agora, setAgora] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), intervaloMs)
    return () => clearInterval(t)
  }, [intervaloMs])
  return agora
}
