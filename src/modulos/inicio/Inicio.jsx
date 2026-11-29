import { Link } from 'react-router-dom'
import { useApp } from '../../estado/AppProvider'
import { CAMPANHAS, OFERTA_PERSONALIZADA } from '../../dados/promocoes'
import ListaUnidades from '../../componentes/ListaUnidades'
import Ilustra from '../../componentes/Ilustra'
import { ROTAS } from '../../app/rotas'

export default function Inicio() {
  const { unidade, conta } = useApp()
  const personalizada = conta?.consentimentos.personalizacao.ativo

  return (
    <>
      <section className="capa">
        <div className="capa-texto">
          <p className="sobrelinha">Desde 2020, em Recife</p>
          <h1>Cuscuz quente, café coado e tapioca na hora</h1>
          <p>Peça pelo app, retire no balcão sem fila e junte pontos a cada visita. O cardápio muda de unidade para unidade, e no São João muda mais ainda.</p>
          <div className="capa-acoes">
            {unidade ? (
              <Link to={ROTAS.cardapio} className="botao">
                Ver cardápio de {unidade.nome}
              </Link>
            ) : (
              <a href="#unidades" className="botao">
                Escolher unidade
              </a>
            )}
            {!conta && (
              <Link to={ROTAS.cadastro()} className="botao secundario">
                Criar conta
              </Link>
            )}
          </div>
        </div>
        <div className="capa-arte" aria-hidden="true">
          <Ilustra item={{ id: 'cuscuz-ovo', categoria: 'cuscuz' }} className="capa-prato" prioridade />
          <div className="capa-bilhete">
            <span className="capa-bilhete-topo">
              <span>Boa Viagem · Recife</span>
              <span className="pronto">Pronto para retirada</span>
            </span>
            <span className="capa-bilhete-codigo">AG-472</span>
            <span className="capa-bilhete-itens">
              <span>1× Cuscuz com ovo e manteiga de garrafa</span>
              <span>1× Café coado na hora</span>
            </span>
            <span className="capa-bilhete-pontos">+24 pontos</span>
          </div>
        </div>
      </section>

      <div className="faixa-campanhas">
        {personalizada && (
          <article className="campanha destaque">
            <p className="sobrelinha">Para você · com base no seu consentimento</p>
            <h3>{OFERTA_PERSONALIZADA.titulo}</h3>
            <p>{OFERTA_PERSONALIZADA.texto}</p>
          </article>
        )}
        {CAMPANHAS.map((c) => (
          <article key={c.id} className="campanha">
            <h3>{c.titulo}</h3>
            <p>{c.texto}</p>
          </article>
        ))}
      </div>

      <section id="unidades" className="secao-unidades">
        <h2>Onde você vai retirar?</h2>
        <p>Cada loja tem cozinha, estoque e horário próprios. Escolha a sua para ver só o que ela prepara hoje.</p>
        <ListaUnidades />
      </section>
    </>
  )
}
