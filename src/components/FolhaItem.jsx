import { useEffect, useRef, useState } from 'react'
import Ilustra from './Ilustra'
import Quantidade from './Quantidade'
import { dinheiro } from '../domain/formato'

// Detalhe do item + adicionar à sacola. Usado no app/web e no totem (classe extra para tamanho).
export default function FolhaItem({ item, unidade, aoFechar, aoAdicionar, className = '' }) {
  const [qtd, setQtd] = useState(1)
  const [obs, setObs] = useState('')
  const fecharRef = useRef(null)

  useEffect(() => {
    fecharRef.current?.focus()
    const tecla = (e) => e.key === 'Escape' && aoFechar()
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [aoFechar])

  const variacao = unidade && item.variacoes?.[unidade.uf]

  return (
    <div className="fundo-modal" onClick={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className={`folha ${className}`} role="dialog" aria-modal="true" aria-labelledby="folha-titulo" style={{ position: 'relative' }}>
        <button ref={fecharRef} className="fechar" onClick={aoFechar} aria-label="Fechar">
          ✕
        </button>
        <Ilustra categoria={item.categoria} />
        <div className="folha-corpo">
          <h2 id="folha-titulo">{item.nome}</h2>
          <p>{item.descricao}</p>
          {item.tags.length > 0 && (
            <p style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {item.tags.map((t) => (
                <span key={t} className="selo">
                  {t}
                </span>
              ))}
            </p>
          )}
          {variacao && (
            <div className="aviso info">
              <p>
                <strong>Receita da casa:</strong> {variacao}
              </p>
            </div>
          )}
          <div className="campo">
            <label htmlFor="obs">Alguma observação? (opcional)</label>
            <textarea id="obs" maxLength={120} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Ex.: sem cebola, bem passado" />
          </div>
          <div className="folha-acoes">
            <Quantidade valor={qtd} aoMudar={setQtd} minimo={1} />
            <button className="botao" onClick={() => aoAdicionar({ item, qtd, obs })}>
              Adicionar · {dinheiro(item.preco * qtd)}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
