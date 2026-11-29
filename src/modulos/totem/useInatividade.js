import { useEffect, useRef, useState } from 'react'

// Totem: depois de `limiteMs` sem toque, mostra um aviso com contagem regressiva;
// se ninguém responder em `avisoMs`, chama aoExpirar (limpa a sessão e volta ao início).
export function useInatividade({ ativo, limiteMs = 60000, avisoMs = 15000, aoExpirar }) {
  const [restante, setRestante] = useState(null) // segundos restantes quando o aviso está aberto
  const ultimo = useRef(0)
  const expirar = useRef(aoExpirar)

  useEffect(() => {
    expirar.current = aoExpirar
  }, [aoExpirar])

  useEffect(() => {
    if (!ativo) return
    const tocar = () => {
      ultimo.current = Date.now()
    }
    const eventos = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    eventos.forEach((ev) => window.addEventListener(ev, tocar, { passive: true }))
    ultimo.current = Date.now()
    const t = setInterval(() => {
      const parado = Date.now() - ultimo.current
      if (parado < limiteMs) return setRestante(null)
      const falta = Math.ceil((limiteMs + avisoMs - parado) / 1000)
      if (falta <= 0) {
        setRestante(null)
        ultimo.current = Date.now()
        expirar.current()
      } else setRestante(falta)
    }, 500)
    return () => {
      clearInterval(t)
      eventos.forEach((ev) => window.removeEventListener(ev, tocar))
    }
  }, [ativo, limiteMs, avisoMs])

  const continuar = () => {
    ultimo.current = Date.now()
    setRestante(null)
  }

  return { restante: ativo ? restante : null, continuar }
}
