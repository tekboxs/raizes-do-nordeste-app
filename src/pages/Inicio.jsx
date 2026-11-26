import { Link } from 'react-router-dom'
import { useApp } from '../state/AppProvider'
import { CAMPANHAS, OFERTA_PERSONALIZADA } from '../data/promocoes'
import ListaUnidades from '../components/ListaUnidades'
import Ilustra from '../components/Ilustra'

export default function Inicio() {
  const { unidade, conta } = useApp()
  const personalizada = conta?.consentimentos.personalizacao.ativo

  return (
    <>
      <section className="capa">
        <div className="capa-texto">
          <p className="sobrelinha">Desde 2020, em Recife</p>
          <h1>
            Cuscuz quente, café coado e <span>tapioca na hora.</span>
          </h1>
          <p>Peça pelo app, retire no balcão sem fila e junte pontos a cada visita. O cardápio muda de unidade para unidade, e no São João muda mais ainda.</p>
          <div className="capa-acoes">
            {unidade ? (
              <Link to="/cardapio" className="botao">
                Ver cardápio de {unidade.nome}
              </Link>
            ) : (
              <a href="#unidades" className="botao">
                Escolher unidade
              </a>
            )}
            {!conta && (
              <Link to="/cadastro" className="botao secundario">
                Criar conta
              </Link>
            )}
          </div>
        </div>
        <div className="capa-arte" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr' }}>
          <Ilustra categoria="cuscuz" />
          <Ilustra categoria="tapiocas" />
          <Ilustra categoria="bebidas" />
          <Ilustra categoria="bolos" />
        </div>
      </section>

      <div className="faixa-campanhas">
        {personalizada && (
          <article className="campanha azul">
            <p className="sobrelinha" style={{ color: '#f3d27a' }}>
              Para você · com base no seu consentimento
            </p>
            <h3>{OFERTA_PERSONALIZADA.titulo}</h3>
            <p>{OFERTA_PERSONALIZADA.texto}</p>
          </article>
        )}
        {CAMPANHAS.map((c) => (
          <article key={c.id} className={`campanha ${c.cor}`}>
            <h3>{c.titulo}</h3>
            <p>{c.texto}</p>
          </article>
        ))}
      </div>

      <section id="unidades" style={{ scrollMarginTop: 90 }}>
        <h2>Onde você vai retirar?</h2>
        <p>Cada loja tem cozinha, estoque e horário próprios. Escolha a sua para ver só o que ela prepara hoje.</p>
        <ListaUnidades />
      </section>
    </>
  )
}
