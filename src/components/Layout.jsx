import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useApp } from '../state/AppProvider'
import { quantidadeTotal } from '../domain/carrinho'
import Selo from './Selo'
import AvisoCookies from './AvisoCookies'
import { IconeCardapio, IconeConta, IconeEstrela, IconeLocal, IconePedidos, IconeSacola } from './Icones'

export default function Layout() {
  const { estado, unidade, conta } = useApp()
  const qtd = quantidadeTotal(estado.carrinho)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const linkConta = conta ? '/privacidade' : '/entrar'

  return (
    <div className="casca">
      <a className="pular" href="#principal">
        Pular para o conteúdo
      </a>
      <Link to="/demo" className="faixa-prototipo">
        Protótipo acadêmico com dados fictícios · Painel de teste para o avaliador →
      </Link>
      <header className="topo">
        <div className="bandeirinhas" aria-hidden="true" />
        <div className="topo-linha">
          <Link to="/" className="marca" aria-label="Raízes do Nordeste, página inicial">
            <Selo />
            <span className="marca-nome">
              Raízes do Nordeste
              <small>Lanchonete nordestina</small>
            </span>
          </Link>
          <nav className="nav-desktop" aria-label="Principal">
            <NavLink to="/cardapio">Cardápio</NavLink>
            <NavLink to="/pedidos">Meus pedidos</NavLink>
            <NavLink to="/fidelidade">Pontos</NavLink>
            <NavLink to="/carrinho">
              Sacola{qtd > 0 && <span className="contador">{qtd}</span>}
            </NavLink>
            <NavLink to={linkConta}>{conta ? conta.nome.split(' ')[0] : 'Entrar'}</NavLink>
          </nav>
          <Link to="/unidades" className="chip-unidade" aria-label={unidade ? `Unidade ${unidade.nome}, trocar` : 'Escolher unidade'}>
            <IconeLocal />
            <span>{unidade ? `${unidade.nome} · ${unidade.cidade}` : 'Escolher unidade'}</span>
          </Link>
        </div>
      </header>

      <main id="principal" className="conteudo">
        <Outlet />
      </main>

      <footer className="rodape">
        <p>
          Protótipo acadêmico (UNINTER, Projeto Multidisciplinar, trilha Front-End). Dados fictícios, nenhum pagamento real.
        </p>
        <p>
          <Link to="/politica">Política de privacidade</Link>
          <Link to="/privacidade">Meus dados (LGPD)</Link>
          <Link to="/demo">Como testar</Link>
          <Link to="/totem">Modo totem</Link>
        </p>
      </footer>

      <nav className="nav-inferior" aria-label="Navegação do app">
        <NavLink to="/cardapio">
          <IconeCardapio />
          Cardápio
        </NavLink>
        <NavLink to="/carrinho">
          <IconeSacola />
          Sacola
          {qtd > 0 && <span className="contador">{qtd}</span>}
        </NavLink>
        <NavLink to="/pedidos">
          <IconePedidos />
          Pedidos
        </NavLink>
        <NavLink to="/fidelidade">
          <IconeEstrela />
          Pontos
        </NavLink>
        <NavLink to={linkConta}>
          <IconeConta />
          {conta ? 'Conta' : 'Entrar'}
        </NavLink>
      </nav>

      {estado.cookies === null && <AvisoCookies />}
    </div>
  )
}
