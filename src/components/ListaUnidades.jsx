import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UNIDADES, buscarUnidade } from '../data/unidades'
import { useApp } from '../state/AppProvider'
import { linhasIndisponiveis } from '../domain/carrinho'
import { buscarItem } from '../data/cardapio'

const MOVIMENTO = { alto: 'Movimento alto agora', medio: 'Movimento normal' }

export default function ListaUnidades() {
  const { estado, dispatch, opcoesDisponibilidade } = useApp()
  const navegar = useNavigate()
  const [confirmar, setConfirmar] = useState(null) // { unidadeId, perdidos: [...] }

  function escolher(id) {
    const perdidos = linhasIndisponiveis(estado.carrinho, buscarUnidade(id), opcoesDisponibilidade)
    if (estado.unidadeId && estado.unidadeId !== id && perdidos.length > 0) {
      setConfirmar({ unidadeId: id, perdidos })
      return
    }
    dispatch({ tipo: 'escolherUnidade', unidadeId: id })
    navegar('/cardapio')
  }

  return (
    <>
      {confirmar && (
        <div className="aviso atencao" role="alert">
          <p>
            <strong>{buscarUnidade(confirmar.unidadeId).nome} não tem tudo que está na sua sacola:</strong>{' '}
            {confirmar.perdidos.map((p) => buscarItem(p.linha.itemId).nome).join(', ')}.
          </p>
          <p>Se trocar, esses itens ficam marcados e precisam sair da sacola antes de pagar.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              className="botao pequeno"
              onClick={() => {
                dispatch({ tipo: 'escolherUnidade', unidadeId: confirmar.unidadeId })
                navegar('/carrinho')
              }}
            >
              Trocar mesmo assim
            </button>
            <button className="botao pequeno secundario" onClick={() => setConfirmar(null)}>
              Manter unidade atual
            </button>
          </div>
        </div>
      )}
      <div className="lista-unidades">
        {UNIDADES.map((u) => (
          <button key={u.id} className={`cartao unidade ${estado.unidadeId === u.id ? 'ativa' : ''}`} onClick={() => escolher(u.id)} aria-pressed={estado.unidadeId === u.id}>
            <span className="sobrelinha" style={{ marginBottom: 0 }}>
              {u.cidade} · {u.uf}
            </span>
            <h3>{u.nome}</h3>
            <span className="meta">
              {u.endereco}
              <br />
              Aberto das {u.horario}
            </span>
            <span className="selos">
              <span className={`selo ${u.cozinha === 'completa' ? 'verde' : 'azul'}`}>{u.cozinha === 'completa' ? 'Cozinha completa' : 'Cardápio reduzido'}</span>
              <span className="selo">{MOVIMENTO[u.movimento]}</span>
              {u.origem && <span className="selo acafrao">Loja fundadora</span>}
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
