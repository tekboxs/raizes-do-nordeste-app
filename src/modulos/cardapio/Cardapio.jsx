import { useCallback, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { CATEGORIAS, ITENS } from '../../dados/cardapio'
import { disponibilidade } from '../../dominio/disponibilidade'
import { dinheiro } from '../../core/formato'
import { quantidadeTotal } from '../../dominio/carrinho'
import { useApp } from '../../estado/AppProvider'
import { useSacola } from '../../estado/useSacola'
import CartaoItem from './componentes/CartaoItem'
import FolhaItem from '../../componentes/FolhaItem'
import { LinhasSacola, Totais } from '../../componentes/ResumoSacola'
import PedidoEmAndamento from './componentes/PedidoEmAndamento'
import { ROTAS } from '../../app/rotas'
import { IconeSol } from '../../componentes/Icones'

export default function Cardapio() {
  const { unidade, dispatch, opcoesDisponibilidade } = useApp()
  const sacola = useSacola()
  const [aberto, setAberto] = useState(null)
  const [aviso, setAviso] = useState('')
  const fechar = useCallback(() => setAberto(null), [])

  if (!unidade) return <Navigate to={ROTAS.unidades} replace />

  const porCategoria = CATEGORIAS.map((c) => ({
    ...c,
    itens: ITENS.filter((i) => i.categoria === c.id).map((item) => ({ item, disp: disponibilidade(item, unidade, opcoesDisponibilidade) })),
  }))
  const disponiveisPrimeiro = (a, b) => Number(b.disp.disponivel) - Number(a.disp.disponivel)
  porCategoria.forEach((c) => c.itens.sort(disponiveisPrimeiro))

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
        <h1 className="titulo-fome">
          Tá com fome de quê?
          <IconeSol className="sol" />
        </h1>
        <p>
          Retirada em {unidade.nome}, {unidade.cidade}. Pronto em ~{unidade.tempoPreparoMin} min
          {unidade.movimento === 'alto' && ', casa cheia agora'}.
          {unidade.cozinha === 'reduzida' && ' Cozinha reduzida, sem pratos de forno e fogão.'}{' '}
          <Link to={ROTAS.unidades}>Trocar unidade</Link>
        </p>
      </div>

      <PedidoEmAndamento />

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
              <div className={`bento n-${c.itens.length}`}>
                {c.itens.map(({ item, disp }, i) => (
                  <CartaoItem
                    key={item.id}
                    item={item}
                    disp={disp}
                    aoAbrir={setAberto}
                    destaque={i === 0 && disp.disponivel}
                    prioridade={c === porCategoria[0] && i === 0}
                  />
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
                <Link to={ROTAS.carrinho} className="botao cheio">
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
        <Link to={ROTAS.carrinho} className="barra-carrinho">
          <span>
            {qtd} {qtd === 1 ? 'item' : 'itens'} · {dinheiro(sacola.totais.total)}
          </span>
          <span>Ver sacola</span>
        </Link>
      )}

      {aberto && <FolhaItem item={aberto} unidade={unidade} aoFechar={fechar} aoAdicionar={adicionar} />}
    </>
  )
}
