import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { hashSenha } from '../state/estado'
import { mascararTelefone, validarEmail, validarNome, validarSenha, validarTelefone } from '../domain/validacao'

// LGPD no cadastro:
// - termos/política são obrigatórios (base legal: execução de contrato);
// - fidelidade, ofertas personalizadas e marketing são opcionais, separados e DESMARCADOS por padrão;
// - data de nascimento só é pedida se a pessoa aceitar ofertas personalizadas (minimização).
export default function Cadastro() {
  const { estado, dispatch } = useApp()
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const voltar = params.get('voltar') || '/cardapio'

  const [dados, setDados] = useState({ nome: '', email: '', telefone: '', senha: '', nascimento: '' })
  const [cons, setCons] = useState({ termos: false, fidelidade: false, personalizacao: false, comunicacoes: false })
  const [erros, setErros] = useState({})
  const [enviando, setEnviando] = useState(false)

  const mudar = (campo) => (e) => setDados((d) => ({ ...d, [campo]: campo === 'telefone' ? mascararTelefone(e.target.value) : e.target.value }))
  const marcar = (campo) => (e) => setCons((c) => ({ ...c, [campo]: e.target.checked }))

  async function enviar(e) {
    e.preventDefault()
    const novos = {
      nome: validarNome(dados.nome),
      email: validarEmail(dados.email) ?? (estado.contas.some((c) => c.email === dados.email.trim().toLowerCase()) ? 'Já existe uma conta com este e-mail.' : null),
      telefone: validarTelefone(dados.telefone),
      senha: validarSenha(dados.senha),
      termos: cons.termos ? null : 'Para criar a conta, é preciso aceitar os termos e a política de privacidade.',
    }
    const filtrados = Object.fromEntries(Object.entries(novos).filter(([, v]) => v))
    setErros(filtrados)
    if (Object.keys(filtrados).length) {
      document.getElementById(Object.keys(filtrados)[0])?.focus()
      return
    }
    setEnviando(true)
    const senhaHash = await hashSenha(dados.email, dados.senha)
    dispatch({ tipo: 'cadastrar', dados, consentimentos: cons, senhaHash })
    navegar(voltar)
  }

  const campo = (id, rotulo, props = {}, dica) => (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input id={id} value={dados[id]} onChange={mudar(id)} aria-invalid={!!erros[id]} aria-describedby={`${id}-info`} {...props} />
      <span id={`${id}-info`}>
        {erros[id] && <span className="erro-campo">{erros[id]}</span>}
        {dica && <span className="dica"> {dica}</span>}
      </span>
    </div>
  )

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
      <h1>Criar conta</h1>
      <p>Pedimos só o necessário. Ao lado de cada dado, dizemos para que ele serve.</p>
      <form className="cartao" onSubmit={enviar} noValidate>
        {Object.keys(erros).length > 0 && (
          <div className="aviso erro" role="alert">
            <p>Confira os campos marcados abaixo.</p>
          </div>
        )}
        {campo('nome', 'Nome', { autoComplete: 'name' }, 'Para chamar você no balcão.')}
        {campo('email', 'E-mail', { type: 'email', autoComplete: 'email' }, 'Para entrar na conta e receber o comprovante.')}
        {campo('telefone', 'Celular com DDD', { inputMode: 'tel', autoComplete: 'tel', placeholder: '(81) 99999-0000' }, 'Para avisar quando o pedido ficar pronto.')}
        {campo('senha', 'Senha', { type: 'password', autoComplete: 'new-password' }, 'Mínimo de 8 caracteres, com letras e número.')}

        <h2 style={{ fontSize: '1.15rem', marginTop: 24 }}>Seus dados, suas escolhas</h2>

        <div className="consentimento">
          <input type="checkbox" id="termos" checked={cons.termos} onChange={marcar('termos')} aria-invalid={!!erros.termos} aria-describedby="termos-dica" />
          <label htmlFor="termos">
            Li e aceito os termos de uso e a <Link to="/politica" target="_blank">política de privacidade</Link> (obrigatório)
          </label>
          <p className="dica" id="termos-dica">
            {erros.termos ? <span className="erro-campo">{erros.termos}</span> : 'Necessário para criar a conta e processar seus pedidos.'}
          </p>
        </div>

        <div className="consentimento">
          <input type="checkbox" id="fidelidade" checked={cons.fidelidade} onChange={marcar('fidelidade')} aria-describedby="fid-dica" />
          <label htmlFor="fidelidade">Quero participar do programa de fidelidade (opcional)</label>
          <p className="dica" id="fid-dica">
            Usamos o histórico dos seus pedidos (o que, quando e onde) para calcular pontos e níveis. Sem isso, você pede normalmente, só não acumula pontos.
          </p>
        </div>

        <div className="consentimento">
          <input type="checkbox" id="personalizacao" checked={cons.personalizacao} onChange={marcar('personalizacao')} aria-describedby="pers-dica" />
          <label htmlFor="personalizacao">Quero receber ofertas personalizadas (opcional)</label>
          <p className="dica" id="pers-dica">
            Usamos sua frequência de consumo e sua faixa de idade para escolher campanhas. Nunca vendemos nem compartilhamos esses dados com terceiros.
          </p>
        </div>

        {cons.personalizacao && (
          <div className="campo" style={{ marginLeft: 36 }}>
            <label htmlFor="nascimento">Data de nascimento (opcional)</label>
            <input id="nascimento" type="date" value={dados.nascimento} onChange={mudar('nascimento')} aria-describedby="nasc-dica" />
            <span className="dica" id="nasc-dica">
              Só para ofertas por faixa de idade e mimo de aniversário. Se você revogar as ofertas personalizadas, apagamos esta data.
            </span>
          </div>
        )}

        <div className="consentimento">
          <input type="checkbox" id="comunicacoes" checked={cons.comunicacoes} onChange={marcar('comunicacoes')} aria-describedby="com-dica" />
          <label htmlFor="comunicacoes">Aceito receber novidades por e-mail e WhatsApp (opcional)</label>
          <p className="dica" id="com-dica">
            No máximo uma mensagem por semana. Dá para cancelar a qualquer momento em Meus dados.
          </p>
        </div>

        <button className="botao cheio" disabled={enviando} style={{ marginTop: 12 }}>
          Criar conta
        </button>
      </form>
      <p style={{ marginTop: 20 }}>
        Já tem conta? <Link to={`/entrar?voltar=${encodeURIComponent(voltar)}`}>Entrar</Link>
      </p>
    </div>
  )
}
