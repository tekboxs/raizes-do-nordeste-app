import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../../estado/AppProvider'
import { hashSenha } from '../../estado/estado'
import { validarEmail } from '../../core/validacao'
import { ROTAS } from '../../app/rotas'

export default function Entrar() {
  const { estado, dispatch } = useApp()
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const voltar = params.get('voltar') || ROTAS.cardapio
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    const erroEmail = validarEmail(email)
    if (erroEmail || !senha) {
      setErro(erroEmail ?? 'Informe a senha.')
      return
    }
    setEnviando(true)
    const conta = estado.contas.find((c) => c.email === email.trim().toLowerCase())
    const hash = await hashSenha(email, senha)
    setEnviando(false)
    // mensagem genérica: não revela se o e-mail existe (evita enumeração de contas)
    if (!conta || conta.senhaHash !== hash) {
      setErro('E-mail ou senha incorretos.')
      return
    }
    dispatch({ tipo: 'entrar', contaId: conta.id })
    navegar(voltar)
  }

  return (
    <div style={{ maxWidth: 460, margin: '0 auto' }}>
      <h1>Entrar</h1>
      <p>Com sua conta você junta pontos, acompanha pedidos e controla seus dados.</p>
      <form className="cartao" onSubmit={entrar} noValidate>
        {erro && (
          <div className="aviso erro" role="alert">
            <p>{erro}</p>
          </div>
        )}
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input id="senha" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </div>
        <button className="botao cheio" disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
        <div className="aviso info" style={{ marginBottom: 0 }}>
          <p>
            <strong>Conta de demonstração:</strong> maria@exemplo.com / raizes2026
          </p>
        </div>
      </form>
      <p style={{ marginTop: 20 }}>
        Primeira vez? <Link to={ROTAS.cadastro(voltar)}>Criar conta</Link>
      </p>
    </div>
  )
}
