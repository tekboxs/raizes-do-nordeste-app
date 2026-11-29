import { useEffect, useRef, useState } from 'react'

export function useInatividade({ ativo, limiteMs = 60000, avisoMs = 15000, aoExpirar }) {
  const [segundosRestantes, setSegundosRestantes] = useState(null)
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
      if (parado < limiteMs) return setSegundosRestantes(null)
      const falta = Math.ceil((limiteMs + avisoMs - parado) / 1000)
      if (falta <= 0) {
        setSegundosRestantes(null)
        ultimo.current = Date.now()
        expirar.current()
      } else setSegundosRestantes(falta)
    }, 500)
    return () => {
      clearInterval(t)
      eventos.forEach((ev) => window.removeEventListener(ev, tocar))
    }
  }, [ativo, limiteMs, avisoMs])

  const continuar = () => {
    ultimo.current = Date.now()
    setSegundosRestantes(null)
  }

  return { segundosRestantes: ativo ? segundosRestantes : null, continuar }
}
