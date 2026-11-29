import cardapio from '../assets/icones/cardapio.svg'
import pedidos from '../assets/icones/pedidos.svg'
import estrela from '../assets/icones/estrela.svg'
import conta from '../assets/icones/conta.svg'
import sacola from '../assets/icones/sacola.svg'
import cadeado from '../assets/icones/cadeado.svg'
import mais from '../assets/icones/mais.svg'
import sol from '../assets/icones/sol.svg'
import mandacaru from '../assets/icones/mandacaru.svg'

// Máscara em vez de <img> para o ícone herdar a cor do texto (currentColor).
function Icone({ src, tamanho = 20, className = '' }) {
  return (
    <span
      className={`icone ${className}`.trim()}
      aria-hidden="true"
      style={{ '--icone': `url("${src}")`, '--tamanho': `${tamanho}px` }}
    />
  )
}

export const IconeCardapio = () => <Icone src={cardapio} />
export const IconePedidos = () => <Icone src={pedidos} />
export const IconeEstrela = () => <Icone src={estrela} />
export const IconeConta = () => <Icone src={conta} />
export const IconeSacola = () => <Icone src={sacola} />
export const IconeCadeado = () => <Icone src={cadeado} tamanho={16} />
export const IconeMais = () => <Icone src={mais} tamanho={16} />
export const IconeSol = ({ className }) => <Icone src={sol} tamanho={28} className={className} />
export const IconeMandacaru = ({ className }) => <Icone src={mandacaru} tamanho={22} className={className} />
