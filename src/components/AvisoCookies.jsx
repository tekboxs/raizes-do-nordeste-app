import { Link } from 'react-router-dom'
import { useApp } from '../state/AppProvider'

// LGPD: aviso na primeira visita. Recusar não bloqueia o uso; o essencial (sacola, sessão) sempre funciona.
export default function AvisoCookies() {
  const { dispatch } = useApp()
  const responder = (escolha) => dispatch({ tipo: 'responderCookies', escolha })
  return (
    <section className="aviso-cookies" role="dialog" aria-labelledby="cookies-titulo" aria-live="polite">
      <h2 id="cookies-titulo">Sobre os dados deste navegador</h2>
      <p>
        Guardamos aqui no seu aparelho só o necessário para o app funcionar: unidade escolhida, sacola e sessão. Com sua permissão, também
        registramos de forma anônima quais telas são mais usadas, para melhorar o cardápio digital. Não usamos rastreadores de anúncio.
      </p>
      <p>
        <Link to="/politica">Ler a política de privacidade</Link>
      </p>
      <div className="acoes">
        <button className="botao secundario" onClick={() => responder('essenciais')}>
          Só o essencial
        </button>
        <button className="botao" onClick={() => responder('todos')}>
          Permitir estatísticas anônimas
        </button>
      </div>
    </section>
  )
}
