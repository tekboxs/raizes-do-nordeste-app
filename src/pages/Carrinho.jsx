import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { useSacola } from '../state/useSacola'
import { RECOMPENSAS, avaliarRecompensa } from '../domain/fidelidade'
import { novoIdPedido } from '../domain/pedido'
import { validarNome } from '../domain/validacao'
import { LinhasSacola, Totais } from '../components/ResumoSacola'
import Ilustra from '../components/Ilustra'

export default function Carrinho() {
  const { estado, dispatch, unidade, conta } = useApp()
  const sacola = useSacola()
  const navegar = useNavigate()
  const [codigo, setCodigo] = useState(estado.cupom?.codigo ?? '')
  const [nomeChamada, setNomeChamada] = useState('')
  const [erroNome, setErroNome] = useState('')
  const [consumo, setConsumo] = useState('retirada')

  if (sacola.vazia) {
    return (
      <div className="vazio">
        <div style={{ width: 140, height: 130, margin: '0 auto 16px', border: 'var(--borda)', borderRadius: 6, overflow: 'hidden' }}>
          <Ilustra categoria="tapiocas" />
        </div>
        <h1>Sacola vazia</h1>
        <p>Que tal um cuscuz para começar o dia?</p>
        <Link className="botao" to={unidade ? '/cardapio' : '/unidades'}>
          Ver cardápio
        </Link>
      </div>
    )
  }

  const consentiuFidelidade = conta?.consentimentos.fidelidade.ativo

  function aplicar(e) {
    e.preventDefault()
    dispatch({ tipo: 'definirCupom', cupom: codigo.trim() ? { codigo: codigo.trim() } : null })
  }

  function irParaPagamento() {
    if (!conta) {
      const erro = validarNome(nomeChamada)
      setErroNome(erro ?? '')
      if (erro) return
    }
    const id = novoIdPedido()
    dispatch({
      tipo: 'criarPedido',
      pedido: {
        id,
        criadoEm: Date.now(),
        canal: 'app',
        unidadeId: unidade.id,
        tempoPreparoMin: unidade.tempoPreparoMin,
        contaId: conta?.id ?? null,
        nomeChamada: conta ? conta.nome.split(' ')[0] : nomeChamada.trim(),
        consumo,
        linhas: sacola.linhas,
        subtotal: sacola.totais.subtotal,
        descontos: sacola.totais.descontos,
        total: sacola.totais.total,
        cupom: sacola.cupom?.ok ? sacola.cupom.codigo : null,
        recompensaId: sacola.resgate?.ok ? sacola.recompensa.id : null,
        pagamento: { estado: 'pendente', tentativas: [] },
      },
    })
    navegar(`/pagamento/${id}`)
  }

  const bloqueado = sacola.problemas.length > 0 || !unidade

  return (
    <>
      <p className="sobrelinha">Passo 3 de 4</p>
      <h1>Sua sacola</h1>
      <div className="layout-duplo">
        <div style={{ display: 'grid', gap: 20 }}>
          <section className="cartao" aria-labelledby="h-itens">
            <h2 id="h-itens" style={{ fontSize: '1.2rem' }}>
              Itens para retirar em {unidade?.nome ?? '...'}
            </h2>
            {sacola.problemas.length > 0 && (
              <div className="aviso erro" role="alert">
                <p>Alguns itens não estão disponíveis nesta unidade. Remova-os ou troque de unidade.</p>
              </div>
            )}
            <LinhasSacola linhas={sacola.linhas} problemas={sacola.problemas} />
            <p style={{ marginTop: 12 }}>
              <Link to="/cardapio">+ Adicionar mais itens</Link>
            </p>
          </section>

          <section className="cartao" aria-labelledby="h-cupom">
            <h2 id="h-cupom" style={{ fontSize: '1.2rem' }}>
              Cupom
            </h2>
            <form onSubmit={aplicar} style={{ display: 'flex', gap: 10, alignItems: 'end' }}>
              <div className="campo" style={{ flex: 1, marginBottom: 0 }}>
                <label htmlFor="cupom" className="sr-only">
                  Código do cupom
                </label>
                <input id="cupom" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ex.: CUSCUZ5" autoComplete="off" aria-invalid={sacola.cupom?.ok === false} aria-describedby="cupom-msg" />
              </div>
              <button className="botao secundario">Aplicar</button>
            </form>
            <p id="cupom-msg" role="status" style={{ marginTop: 8 }}>
              {sacola.cupom?.ok === false && <span className="erro-campo">{sacola.cupom.erro}</span>}
              {sacola.cupom?.ok && <span className="desconto">Cupom {sacola.cupom.codigo} aplicado.</span>}
            </p>
          </section>

          <section className="cartao" aria-labelledby="h-pontos">
            <h2 id="h-pontos" style={{ fontSize: '1.2rem' }}>
              Usar pontos
            </h2>
            {!conta && (
              <p>
                <Link to="/entrar?voltar=/carrinho">Entre na sua conta</Link> para usar e ganhar pontos neste pedido.
              </p>
            )}
            {conta && !consentiuFidelidade && (
              <p>
                Você não participa do programa de fidelidade. <Link to="/fidelidade">Saiba como funciona e ative</Link>.
              </p>
            )}
            {conta && consentiuFidelidade && (
              <>
                <p>
                  Saldo: <strong>{conta.pontos.saldo} pontos</strong>. Os pontos são descontados só quando o pagamento for aprovado.
                </p>
                <div className="opcoes-recompensa" role="radiogroup" aria-label="Recompensas">
                  <label className={`opcao ${!estado.recompensaId ? 'marcada' : ''}`}>
                    <input type="radio" name="recompensa" checked={!estado.recompensaId} onChange={() => dispatch({ tipo: 'definirRecompensa', recompensaId: null })} />
                    Não usar pontos agora
                  </label>
                  {RECOMPENSAS.map((r) => {
                    const av = avaliarRecompensa(r, { saldo: conta.pontos.saldo, linhas: sacola.linhas, consentiu: true })
                    return (
                      <label key={r.id} className={`opcao ${estado.recompensaId === r.id ? 'marcada' : ''} ${!av.ok ? 'desabilitada' : ''}`}>
                        <input type="radio" name="recompensa" disabled={!av.ok} checked={estado.recompensaId === r.id} onChange={() => dispatch({ tipo: 'definirRecompensa', recompensaId: r.id })} />
                        <span>
                          {r.nome} · <strong>{r.custo} pts</strong>
                          {!av.ok && <small>{av.erro}</small>}
                        </span>
                      </label>
                    )
                  })}
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="cartao" aria-labelledby="h-resumo">
          <h2 id="h-resumo" style={{ fontSize: '1.2rem' }}>
            Resumo
          </h2>
          <fieldset style={{ border: 0, padding: 0, margin: '0 0 12px' }}>
            <legend className="rotulo" style={{ fontWeight: 700, marginBottom: 6 }}>
              Como vai ser?
            </legend>
            <div style={{ display: 'grid', gap: 8 }}>
              {[
                ['retirada', 'Retirar no balcão (pick-up)'],
                ['local', 'Comer na loja'],
              ].map(([v, t]) => (
                <label key={v} className={`opcao ${consumo === v ? 'marcada' : ''}`}>
                  <input type="radio" name="consumo" checked={consumo === v} onChange={() => setConsumo(v)} />
                  {t}
                </label>
              ))}
            </div>
          </fieldset>

          {!conta && (
            <div className="campo">
              <label htmlFor="nome-chamada">Nome para chamar no balcão</label>
              <input id="nome-chamada" value={nomeChamada} onChange={(e) => setNomeChamada(e.target.value)} aria-invalid={!!erroNome} aria-describedby="nome-chamada-dica" autoComplete="given-name" />
              {erroNome && <span className="erro-campo">{erroNome}</span>}
              <span id="nome-chamada-dica" className="dica">
                Usado só para chamar você quando o pedido ficar pronto. Não fica guardado depois da retirada.
              </span>
            </div>
          )}

          <Totais {...sacola} />
          {conta && consentiuFidelidade && sacola.totais.total > 0 && (
            <p className="desconto" style={{ marginTop: -6 }}>
              Você vai ganhar {Math.floor(sacola.totais.total / 100)} pontos com este pedido.
            </p>
          )}
          <button className="botao cheio" onClick={irParaPagamento} disabled={bloqueado}>
            Ir para o pagamento
          </button>
          {!conta && (
            <p style={{ marginTop: 12, fontSize: '0.92rem' }}>
              Tem conta? <Link to="/entrar?voltar=/carrinho">Entre</Link> para ganhar pontos.
            </p>
          )}
        </aside>
      </div>
    </>
  )
}
