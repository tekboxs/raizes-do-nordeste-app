import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useApp } from '../estado/AppProvider'
import { quantidadeTotal } from '../dominio/carrinho'
import AvisoCookies from '../modulos/privacidade/componentes/AvisoCookies'
import { IconeCardapio, IconeConta, IconeEstrela, IconePedidos, IconeSacola } from '../componentes/Icones'
import { ROTAS } from './rotas'

export default function Layout() {
  const { estado, conta } = useApp()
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
      <Link to={ROTAS.demo} className="faixa-prototipo">
        Protótipo acadêmico com dados fictícios · <span>Painel de teste</span>
      </Link>
      <header className="topo">
        <div className="topo-linha">
          <Link to={ROTAS.inicio} className="marca">
            Raízes do Nordeste
          </Link>
          <nav className="nav-desktop" aria-label="Principal">
            <NavLink to={ROTAS.cardapio}>Cardápio</NavLink>
            <NavLink to={ROTAS.pedidos}>Meus pedidos</NavLink>
          </nav>
          <nav className="nav-desktop nav-conta" aria-label="Conta">
            {qtd > 0 && <NavLink to={ROTAS.carrinho}>Sacola · {qtd}</NavLink>}
            {conta ? (
              <>
                <NavLink to={ROTAS.fidelidade}>{conta.pontos.saldo} pts</NavLink>
                <NavLink to={linkConta}>{conta.nome.split(' ')[0]}</NavLink>
              </>
            ) : (
              <NavLink to={linkConta}>Entrar</NavLink>
            )}
          </nav>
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
          <Link to={ROTAS.politica}>Política de privacidade</Link>
          <Link to={ROTAS.privacidade}>Meus dados (LGPD)</Link>
          <Link to={ROTAS.demo}>Como testar</Link>
          <Link to={ROTAS.totem}>Modo totem</Link>
          <Link to={ROTAS.creditos}>Créditos das fotos</Link>
        </p>
      </footer>

      <nav className="nav-inferior" aria-label="Navegação do app">
        <NavLink to={ROTAS.cardapio}>
          <IconeCardapio />
          Cardápio
        </NavLink>
        <NavLink to={ROTAS.carrinho}>
          <IconeSacola />
          Sacola
          {qtd > 0 && <span className="contador">{qtd}</span>}
        </NavLink>
        <NavLink to={ROTAS.pedidos}>
          <IconePedidos />
          Pedidos
        </NavLink>
        <NavLink to={ROTAS.fidelidade}>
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
