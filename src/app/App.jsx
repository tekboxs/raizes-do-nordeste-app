import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { AppProvider } from './state/AppProvider'
import Layout from './components/Layout'
import Inicio from './pages/Inicio'
import Unidades from './pages/Unidades'
import Cardapio from './pages/Cardapio'
import Carrinho from './pages/Carrinho'
import Entrar from './pages/Entrar'
import Cadastro from './pages/Cadastro'
import Pagamento from './pages/Pagamento'
import Pedido from './pages/Pedido'
import Pedidos from './pages/Pedidos'
import Fidelidade from './pages/Fidelidade'
import Privacidade from './pages/Privacidade'
import Politica from './pages/Politica'
import Demo from './pages/Demo'
import Creditos from './pages/Creditos'
import Totem from './totem/Totem'

function NaoEncontrado() {
  return (
    <div className="vazio">
      <h1>Página não encontrada</h1>
      <Link className="botao" to="/">
        Voltar ao início
      </Link>
    </div>
  )
}

export function Rotas() {
  return (
    <Routes>
      <Route path="/totem" element={<Totem />} />
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="unidades" element={<Unidades />} />
        <Route path="cardapio" element={<Cardapio />} />
        <Route path="carrinho" element={<Carrinho />} />
        <Route path="entrar" element={<Entrar />} />
        <Route path="cadastro" element={<Cadastro />} />
        <Route path="pagamento/:id" element={<Pagamento />} />
        <Route path="pedido/:id" element={<Pedido />} />
        <Route path="pedidos" element={<Pedidos />} />
        <Route path="fidelidade" element={<Fidelidade />} />
        <Route path="privacidade" element={<Privacidade />} />
        <Route path="politica" element={<Politica />} />
        <Route path="demo" element={<Demo />} />
        <Route path="creditos" element={<Creditos />} />
        <Route path="*" element={<NaoEncontrado />} />
      </Route>
    </Routes>
  )
}

// HashRouter: as rotas funcionam em qualquer hospedagem estática (GitHub Pages, Vercel, Netlify) sem configurar rewrite.
export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Rotas />
      </HashRouter>
    </AppProvider>
  )
}
