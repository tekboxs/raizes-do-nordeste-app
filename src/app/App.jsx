import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { AppProvider } from '../estado/AppProvider'
import Layout from './Layout'
import Inicio from '../modulos/inicio/Inicio'
import Unidades from '../modulos/unidades/Unidades'
import Cardapio from '../modulos/cardapio/Cardapio'
import Carrinho from '../modulos/carrinho/Carrinho'
import Entrar from '../modulos/conta/Entrar'
import Cadastro from '../modulos/conta/Cadastro'
import Pagamento from '../modulos/pagamento/Pagamento'
import Pedido from '../modulos/pedido/Pedido'
import Pedidos from '../modulos/pedido/Pedidos'
import Fidelidade from '../modulos/fidelidade/Fidelidade'
import Privacidade from '../modulos/privacidade/Privacidade'
import Politica from '../modulos/privacidade/Politica'
import Demo from '../modulos/demo/Demo'
import Creditos from '../modulos/creditos/Creditos'
import Totem from '../modulos/totem/Totem'
import { ROTAS } from './rotas'

function NaoEncontrado() {
  return (
    <div className="vazio">
      <h1>Página não encontrada</h1>
      <Link className="botao" to={ROTAS.inicio}>
        Voltar ao início
      </Link>
    </div>
  )
}

export function Rotas() {
  return (
    <Routes>
      <Route path={ROTAS.totem} element={<Totem />} />
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path={ROTAS.unidades} element={<Unidades />} />
        <Route path={ROTAS.cardapio} element={<Cardapio />} />
        <Route path={ROTAS.carrinho} element={<Carrinho />} />
        <Route path={ROTAS.entrar()} element={<Entrar />} />
        <Route path={ROTAS.cadastro()} element={<Cadastro />} />
        <Route path={ROTAS.pagamento(':id')} element={<Pagamento />} />
        <Route path={ROTAS.pedido(':id')} element={<Pedido />} />
        <Route path={ROTAS.pedidos} element={<Pedidos />} />
        <Route path={ROTAS.fidelidade} element={<Fidelidade />} />
        <Route path={ROTAS.privacidade} element={<Privacidade />} />
        <Route path={ROTAS.politica} element={<Politica />} />
        <Route path={ROTAS.demo} element={<Demo />} />
        <Route path={ROTAS.creditos} element={<Creditos />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Route>
    </Routes>
  )
}

// HashRouter: funciona em qualquer hospedagem estática sem configurar rewrite.
export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Rotas />
      </HashRouter>
    </AppProvider>
  )
}
