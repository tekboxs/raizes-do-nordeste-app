import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { dataHora } from '../domain/formato'
import { IconeEscudo } from '../components/Icones'

// Central de privacidade (direitos do titular, LGPD art. 18): ver, baixar, corrigir via suporte,
// revogar consentimentos, excluir a conta. Toda mudança fica registrada na auditoria da conta.
const CONSENTIMENTOS = [
  { chave: 'fidelidade', nome: 'Programa de fidelidade', texto: 'Uso do histórico de pedidos para pontos e níveis.' },
  { chave: 'personalizacao', nome: 'Ofertas personalizadas', texto: 'Uso de frequência de consumo e faixa de idade para escolher campanhas. Revogar apaga sua data de nascimento.' },
  { chave: 'comunicacoes', nome: 'Novidades por e-mail e WhatsApp', texto: 'No máximo uma mensagem por semana.' },
]

export default function Privacidade() {
  const { conta, estado, dispatch } = useApp()
  const navegar = useNavigate()
  const [excluindo, setExcluindo] = useState(false)
  const contaId = conta?.id
  const registrado = useRef(false)

  useEffect(() => {
    // ref evita registro duplicado (StrictMode roda o efeito duas vezes em desenvolvimento)
    if (contaId && !registrado.current) {
      registrado.current = true
      dispatch({ tipo: 'registrarAcesso', descricao: 'Titular consultou os próprios dados' })
    }
  }, [contaId, dispatch])

  if (!conta) return <Navigate to="/entrar?voltar=/privacidade" replace />

  const pedidosDaConta = estado.pedidos.filter((p) => p.contaId === conta.id)

  function baixar() {
    const { senhaHash: _senhaHash, ...dados } = conta
    const blob = new Blob([JSON.stringify({ exportadoEm: new Date().toISOString(), conta: dados, pedidos: pedidosDaConta }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'meus-dados-raizes-do-nordeste.json'
    a.click()
    URL.revokeObjectURL(url)
    dispatch({ tipo: 'registrarAcesso', descricao: 'Titular baixou uma cópia dos dados' })
  }

  return (
    <>
      <p className="sobrelinha" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <IconeEscudo /> LGPD
      </p>
      <h1>Meus dados</h1>
      <p>Aqui você vê tudo o que sabemos sobre você, muda suas autorizações e pode apagar a conta.</p>

      <div className="layout-duplo">
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="cartao" aria-labelledby="h-autorizacoes">
            <h2 id="h-autorizacoes" style={{ fontSize: '1.2rem' }}>
              Suas autorizações
            </h2>
            {CONSENTIMENTOS.map((c) => {
              const atual = conta.consentimentos[c.chave]
              return (
                <div key={c.chave} className="item-consentimento">
                  <div>
                    <label htmlFor={`cons-${c.chave}`}>
                      <strong>{c.nome}</strong>
                    </label>
                    <p>{c.texto}</p>
                    <p>
                      <small>{atual.em ? `${atual.ativo ? 'Autorizado' : 'Revogado'} em ${dataHora(atual.em)}` : 'Nunca autorizado'}</small>
                    </p>
                  </div>
                  <input
                    id={`cons-${c.chave}`}
                    type="checkbox"
                    role="switch"
                    className="interruptor"
                    checked={atual.ativo}
                    onChange={(e) => dispatch({ tipo: 'alterarConsentimento', chave: c.chave, ativo: e.target.checked })}
                  />
                </div>
              )
            })}
            <p style={{ marginTop: 12, fontSize: '0.9rem' }}>
              Termos de uso aceitos em {dataHora(conta.consentimentos.termos.em)}. Eles são necessários para manter a conta.
            </p>
          </section>

          <section className="cartao" aria-labelledby="h-dados">
            <h2 id="h-dados" style={{ fontSize: '1.2rem' }}>
              O que guardamos
            </h2>
            <div className="tabela-rolagem">
              <table className="tabela-dados">
                <tbody>
                  <tr>
                    <th scope="row">Nome</th>
                    <td>{conta.nome}</td>
                  </tr>
                  <tr>
                    <th scope="row">E-mail</th>
                    <td>{conta.email}</td>
                  </tr>
                  <tr>
                    <th scope="row">Celular</th>
                    <td>{conta.telefone}</td>
                  </tr>
                  <tr>
                    <th scope="row">Data de nascimento</th>
                    <td>{conta.nascimento ? new Date(conta.nascimento + 'T12:00').toLocaleDateString('pt-BR') : 'Não guardamos'}</td>
                  </tr>
                  <tr>
                    <th scope="row">Senha</th>
                    <td>Guardada só como código irreversível (hash). Ninguém da equipe consegue ver.</td>
                  </tr>
                  <tr>
                    <th scope="row">Pedidos</th>
                    <td>{pedidosDaConta.length} neste aparelho, mais o histórico usado pelos pontos</td>
                  </tr>
                  <tr>
                    <th scope="row">Pontos</th>
                    <td>
                      {conta.pontos.saldo} de saldo, {conta.pontos.historico.length} movimentações
                    </td>
                  </tr>
                  <tr>
                    <th scope="row">Dados de cartão</th>
                    <td>Nenhum. Ficam só com o parceiro de pagamento.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <button className="botao secundario pequeno" onClick={baixar}>
                Baixar meus dados (JSON)
              </button>
              <Link className="botao secundario pequeno" to="/politica">
                Política de privacidade
              </Link>
            </p>
          </section>
        </div>

        <aside style={{ display: 'grid', gap: 20 }}>
          <section className="cartao" aria-labelledby="h-auditoria">
            <h2 id="h-auditoria" style={{ fontSize: '1.2rem' }}>
              Registro de atividade
            </h2>
            <p style={{ fontSize: '0.9rem' }}>Cada acesso e mudança de autorização fica registrado, para você e para a auditoria da rede.</p>
            <ul className="historico" style={{ maxHeight: 280, overflow: 'auto' }}>
              {[...conta.auditoria].reverse().map((a, i) => (
                <li key={i}>
                  <span>{a.acao}</span>
                  <small style={{ whiteSpace: 'nowrap' }}>{dataHora(a.em)}</small>
                </li>
              ))}
            </ul>
          </section>

          <section className="cartao" aria-labelledby="h-conta">
            <h2 id="h-conta" style={{ fontSize: '1.2rem' }}>
              Conta
            </h2>
            <p>
              <button
                className="botao secundario pequeno"
                onClick={() => {
                  dispatch({ tipo: 'sair' })
                  navegar('/')
                }}
              >
                Sair da conta
              </button>
            </p>
            {!excluindo ? (
              <button className="link-botao perigo" onClick={() => setExcluindo(true)}>
                Excluir minha conta
              </button>
            ) : (
              <div className="aviso erro" role="alert">
                <p>
                  <strong>Tem certeza?</strong> Apagamos seus dados pessoais, pontos e autorizações. Pedidos já pagos ficam guardados sem seu nome, por obrigação fiscal.
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    className="botao pequeno"
                    onClick={() => {
                      dispatch({ tipo: 'excluirConta' })
                      navegar('/')
                    }}
                  >
                    Sim, excluir
                  </button>
                  <button className="botao pequeno secundario" onClick={() => setExcluindo(false)}>
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </section>
        </aside>
      </div>
    </>
  )
}
