import { Link } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { nivel, NIVEIS, RECOMPENSAS } from '../domain/fidelidade'
import { dataHora } from '../domain/formato'
import { OFERTA_PERSONALIZADA } from '../data/promocoes'

function ComoFunciona() {
  return (
    <section className="cartao" aria-labelledby="h-como">
      <h2 id="h-como" style={{ fontSize: '1.2rem' }}>
        Como funciona
      </h2>
      <ul>
        <li>Cada R$ 1 pago vira 1 ponto, creditado quando o pagamento é aprovado.</li>
        <li>Pontos viram descontos e mimos na sacola.</li>
        <li>
          Níveis: {NIVEIS.map((n) => `${n.nome} (${n.minimo}+ pts: ${n.beneficio.toLowerCase()})`).join('; ')}.
        </li>
      </ul>
      <h3>Quais dados o programa usa</h3>
      <p>
        O histórico dos seus pedidos (itens, valor, data e unidade). Só isso. Idade e perfil entram apenas se você também aceitar ofertas personalizadas, em outra
        autorização. Você pode sair do programa quando quiser em <Link to="/privacidade">Meus dados</Link>.
      </p>
    </section>
  )
}

export default function Fidelidade() {
  const { conta, dispatch } = useApp()

  if (!conta) {
    return (
      <>
        <h1>Programa de pontos</h1>
        <p>Junte pontos a cada pedido e troque por café, descontos e mimos.</p>
        <p style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link className="botao" to="/cadastro?voltar=/fidelidade">
            Criar conta
          </Link>
          <Link className="botao secundario" to="/entrar?voltar=/fidelidade">
            Já tenho conta
          </Link>
        </p>
        <ComoFunciona />
      </>
    )
  }

  if (!conta.consentimentos.fidelidade.ativo) {
    return (
      <>
        <h1>Programa de pontos</h1>
        <div className="aviso info">
          <p>
            Você ainda não participa. Para calcular pontos, precisamos da sua autorização para usar o histórico dos seus pedidos.
          </p>
          <button className="botao" onClick={() => dispatch({ tipo: 'alterarConsentimento', chave: 'fidelidade', ativo: true })}>
            Autorizar e participar
          </button>
        </div>
        <ComoFunciona />
      </>
    )
  }

  const n = nivel(conta.pontos.acumulados)
  const proximoMin = NIVEIS.find((x) => x.nome === n.proximo)?.minimo
  const progresso = proximoMin ? Math.min(100, ((conta.pontos.acumulados - n.minimo) / (proximoMin - n.minimo)) * 100) : 100

  return (
    <>
      <h1>Seus pontos</h1>
      <div className="layout-duplo">
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="placar">
            <span className="sobrelinha" style={{ color: 'var(--papel-2)' }}>
              Nível {n.nome}
            </span>
            <span className="numero">{conta.pontos.saldo}</span>
            <span>pontos para usar</span>
            <div className="progresso" role="progressbar" aria-valuenow={Math.round(progresso)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso até o próximo nível">
              <span style={{ width: `${progresso}%` }} />
            </div>
            <small>{n.proximo ? `Faltam ${n.faltam} pontos para o nível ${n.proximo}.` : 'Você está no nível mais alto.'}</small>
          </div>

          <section className="cartao" aria-labelledby="h-recompensas">
            <h2 id="h-recompensas" style={{ fontSize: '1.2rem' }}>
              Recompensas
            </h2>
            <ul className="historico">
              {RECOMPENSAS.map((r) => (
                <li key={r.id}>
                  <span>{r.nome}</span>
                  <strong className={conta.pontos.saldo >= r.custo ? 'mais' : ''}>{r.custo} pts</strong>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: 12 }}>Escolha a recompensa na sacola, antes de pagar.</p>
          </section>

          {conta.consentimentos.personalizacao.ativo && (
            <article className="campanha azul">
              <p className="sobrelinha" style={{ color: '#f3d27a' }}>
                Oferta personalizada
              </p>
              <h3>{OFERTA_PERSONALIZADA.titulo}</h3>
              <p>{OFERTA_PERSONALIZADA.texto}</p>
            </article>
          )}
        </div>

        <aside style={{ display: 'grid', gap: 20 }}>
          <section className="cartao" aria-labelledby="h-extrato">
            <h2 id="h-extrato" style={{ fontSize: '1.2rem' }}>
              Extrato
            </h2>
            {conta.pontos.historico.length === 0 ? (
              <p>Seus pontos aparecem aqui depois do primeiro pedido pago.</p>
            ) : (
              <ul className="historico">
                {[...conta.pontos.historico].reverse().map((h, i) => (
                  <li key={i}>
                    <span>
                      {h.motivo}
                      <br />
                      <small>{dataHora(h.em)}</small>
                    </span>
                    <span className={h.delta > 0 ? 'mais' : 'menos'}>
                      {h.delta > 0 ? '+' : ''}
                      {h.delta}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <ComoFunciona />
        </aside>
      </div>
    </>
  )
}
