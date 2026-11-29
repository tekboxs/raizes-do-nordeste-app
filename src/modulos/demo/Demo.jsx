import { Link } from 'react-router-dom'
import { useApp } from '../../estado/AppProvider'
import { CENARIOS } from '../../dominio/pagamento'
import { ROTAS } from '../../app/rotas'

// Painel para o avaliador reproduzir os cenários do plano de testes sem precisar de back-end.
export default function Demo() {
  const { estado, dispatch } = useApp()
  const demo = estado.demo
  const mudar = (mudancas) => dispatch({ tipo: 'demo', mudancas })

  return (
    <>
      <p className="sobrelinha">Para o avaliador</p>
      <h1>Como testar este protótipo</h1>
      <p>
        Tudo aqui é simulado no navegador: cardápio, estoque, contas e o parceiro de pagamento. Use este painel para provocar os cenários do plano de testes.
      </p>

      <div className="grade-demo">
        <fieldset>
          <legend>Resposta do parceiro de pagamento</legend>
          {Object.entries(CENARIOS).map(([id, nome]) => (
            <label key={id} className="radio-linha">
              <input type="radio" name="cenario" checked={demo.cenario === id} onChange={() => mudar({ cenario: id })} />
              {nome}
            </label>
          ))}
          <p style={{ fontSize: '0.88rem', marginTop: 8 }}>"Demora" responde depois de 15 s; o app desiste de esperar em 8 s e oferece consultar a situação.</p>
        </fieldset>

        <fieldset>
          <legend>Calendário e cozinha</legend>
          <label className="radio-linha">
            <input type="checkbox" checked={demo.saoJoao} onChange={(e) => mudar({ saoJoao: e.target.checked })} />
            Simular período de São João (libera os itens juninos)
          </label>
          <p style={{ fontSize: '0.88rem' }}>Velocidade do relógio da cozinha (status do pedido):</p>
          {[
            [1, 'Tempo real'],
            [30, '30× mais rápido (pronto em ~30 s)'],
          ].map(([v, t]) => (
            <label key={v} className="radio-linha">
              <input type="radio" name="velocidade" checked={demo.velocidade === v} onChange={() => mudar({ velocidade: v })} />
              {t}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Dados de teste</legend>
          <ul style={{ paddingLeft: 18, margin: 0 }}>
            <li>
              Conta: <strong>maria@exemplo.com</strong> / <strong>raizes2026</strong> (230 pontos)
            </li>
            <li>
              Cupons: <strong>CUSCUZ5</strong> (mínimo R$ 30), <strong>BEMVINDO10</strong> (conta nova, 1º pedido)
            </li>
            <li>
              Cartão válido: <strong>4111 1111 1111 1111</strong>, validade futura, CVV 123
            </li>
            <li>Quiosque Paulista: cozinha reduzida e tapioca de carne de sol esgotada</li>
            <li>Fortaleza: bolo de macaxeira esgotado; receitas com variação do Ceará</li>
          </ul>
        </fieldset>

        <fieldset>
          <legend>Canais</legend>
          <p>O mesmo código atende app (celular), web (desktop) e totem.</p>
          <p style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="botao pequeno azul" to={ROTAS.totem}>
              Abrir modo totem
            </Link>
            <Link className="botao pequeno secundario" to={ROTAS.cardapio}>
              Voltar ao app
            </Link>
          </p>
          <button
            className="link-botao perigo"
            onClick={() => {
              if (confirm('Apagar pedidos, contas criadas e sacola deste navegador?')) dispatch({ tipo: 'resetarDemo' })
            }}
          >
            Zerar dados da demonstração
          </button>
        </fieldset>
      </div>
    </>
  )
}
