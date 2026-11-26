import { useCallback, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { CATEGORIAS, ITENS } from '../data/cardapio'
import { disponibilidade } from '../domain/disponibilidade'
import { dinheiro } from '../domain/formato'
import { quantidadeTotal } from '../domain/carrinho'
import { useApp } from '../state/AppProvider'
import { useSacola } from '../state/useSacola'
import CartaoItem from '../components/CartaoItem'
import FolhaItem from '../components/FolhaItem'
import { LinhasSacola, Totais } from '../components/ResumoSacola'

export default function Cardapio() {
  const { unidade, dispatch, opcoesDisponibilidade } = useApp()
  const sacola = useSacola()
  const [aberto, setAberto] = useState(null)
  const [aviso, setAviso] = useState('')
  const fechar = useCallback(() => setAberto(null), [])

  if (!unidade) return <Navigate to="/unidades" replace />

  const porCategoria = CATEGORIAS.map((c) => ({
    ...c,
    itens: ITENS.filter((i) => i.categoria === c.id).map((item) => ({ item, disp: disponibilidade(item, unidade, opcoesDisponibilidade) })),
  }))
  // disponíveis primeiro dentro de cada categoria
  porCategoria.forEach((c) => c.itens.sort((a, b) => Number(b.disp.disponivel) - Number(a.disp.disponivel)))

  function adicionar({ item, qtd, obs }) {
    dispatch({ tipo: 'carrinho', acao: { tipo: 'adicionar', item, qtd, obs } })
    setAberto(null)
    setAviso(`${qtd}× ${item.nome} na sacola.`)
    setTimeout(() => setAviso(''), 2500)
  }

  const qtd = quantidadeTotal(sacola.linhas)

  return (
    <>
      <div className="cabecalho-cardapio">
        <div>
          <p className="sobrelinha">
            Passo 2 de 4 · {unidade.cidade}/{unidade.uf}
          </p>
          <h1>Cardápio de {unidade.nome}</h1>
        </div>
        <p style={{ margin: 0 }}>
          Preparo em ~{unidade.tempoPreparoMin} min{unidade.movimento === 'alto' && ' (horário de movimento alto)'} ·{' '}
          <Link to="/unidades">trocar unidade</Link>
        </p>
      </div>

      {unidade.cozinha === 'reduzida' && (
        <div className="aviso info">
          <p>Esta loja é um quiosque com cozinha reduzida: pratos de forno e fogão aparecem, mas ficam indisponíveis aqui.</p>
        </div>
      )}

      <nav className="abas-categorias" aria-label="Categorias">
        {porCategoria.map((c) => (
          <a key={c.id} href={`#cat-${c.id}`} onClick={(e) => (e.preventDefault(), document.getElementById(`cat-${c.id}`)?.scrollIntoView({ behavior: 'smooth' }))}>
            {c.nome}
          </a>
        ))}
      </nav>

      <div className="layout-cardapio">
        <div>
          {porCategoria.map((c) => (
            <section key={c.id} id={`cat-${c.id}`} className="secao-categoria" aria-labelledby={`h-${c.id}`}>
              <h2 id={`h-${c.id}`}>{c.nome}</h2>
              {c.id === 'juninos' && !c.itens.some((x) => x.disp.disponivel) && (
                <p>Os quitutes de São João voltam em junho. Pode olhar, mas ainda não dá para pedir.</p>
              )}
              <div className="grade-itens">
                {c.itens.map(({ item, disp }) => (
                  <CartaoItem key={item.id} item={item} disp={disp} aoAbrir={setAberto} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <aside className="lateral-carrinho" aria-label="Sua sacola">
          <div className="cartao">
            <h2>Sua sacola</h2>
            {sacola.vazia ? (
              <p>Escolha algo no cardápio para começar.</p>
            ) : (
              <>
                <LinhasSacola linhas={sacola.linhas} problemas={sacola.problemas} />
                <Totais {...sacola} />
                <Link to="/carrinho" className="botao cheio">
                  Revisar e pagar
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>

      <div aria-live="polite" className={aviso ? 'toast' : 'sr-only'}>
        {aviso}
      </div>

      {qtd > 0 && (
        <Link to="/carrinho" className="barra-carrinho">
          <span>
            {qtd} {qtd === 1 ? 'item' : 'itens'} · {dinheiro(sacola.totais.total)}
          </span>
          <span>Ver sacola →</span>
        </Link>
      )}

      {aberto && <FolhaItem item={aberto} unidade={unidade} aoFechar={fechar} aoAdicionar={adicionar} />}
    </>
  )
}
