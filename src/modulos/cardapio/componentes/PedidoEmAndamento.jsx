import { Link } from 'react-router-dom'
import { ETAPAS, codigoRetirada, indiceEtapa, statusAtual } from '../../../dominio/pedido'
import { useAgora, useApp } from '../../../estado/AppProvider'
import { ROTAS } from '../../../app/rotas'
import { IconeMandacaru } from '../../../componentes/Icones'

const ATIVOS = new Set(['recebido', 'em-preparo', 'pronto'])

export default function PedidoEmAndamento() {
  const { estado } = useApp()
  const agora = useAgora(5000)
  const pedido = estado.pedidos.find((p) => ATIVOS.has(statusAtual(p, agora)))
  if (!pedido) return null

  const status = statusAtual(pedido, agora)
  const etapa = ETAPAS[indiceEtapa(status)]
  const progresso = indiceEtapa(status) / indiceEtapa('pronto')

  return (
    <Link to={ROTAS.pedido(pedido.id)} className="pedido-andamento">
      <span className="pedido-andamento-texto">
        <span>
          Pedido <strong>{codigoRetirada(pedido.id)}</strong> · {etapa.nome.toLowerCase()}
        </span>
        <span className="pedido-andamento-ver">Acompanhar</span>
      </span>
      <span className="pedido-andamento-trilho" aria-hidden="true">
        <span className="pedido-andamento-barra" style={{ transform: `scaleX(${Math.max(progresso, 0.08)})` }} />
        <IconeMandacaru className="pedido-andamento-mandacaru" />
      </span>
    </Link>
  )
}
