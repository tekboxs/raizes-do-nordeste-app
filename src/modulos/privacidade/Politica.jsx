// Política de privacidade resumida, em linguagem simples (fictícia, para o protótipo).
export default function Politica() {
  return (
    <article style={{ maxWidth: 720, margin: '0 auto' }}>
      <p className="sobrelinha">Versão 1.0 · protótipo acadêmico</p>
      <h1>Política de privacidade</h1>
      <p>Explicamos, sem juridiquês, quais dados a Raízes do Nordeste usa, para quê e como você controla isso, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>

      <h2>1. Dados que coletamos e por quê</h2>
      <div className="tabela-rolagem cartao">
        <table className="tabela-dados">
          <thead>
            <tr>
              <th>Dado</th>
              <th>Para quê</th>
              <th>Base legal</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nome, e-mail, celular</td>
              <td>Criar a conta, chamar no balcão, enviar comprovante</td>
              <td>Execução de contrato</td>
            </tr>
            <tr>
              <td>Pedidos (itens, valor, unidade, data)</td>
              <td>Preparar e entregar o pedido; obrigação fiscal</td>
              <td>Execução de contrato e obrigação legal</td>
            </tr>
            <tr>
              <td>Histórico de pedidos para pontos</td>
              <td>Programa de fidelidade</td>
              <td>Consentimento (opcional)</td>
            </tr>
            <tr>
              <td>Frequência de consumo e faixa de idade</td>
              <td>Ofertas personalizadas</td>
              <td>Consentimento (opcional)</td>
            </tr>
            <tr>
              <td>Estatísticas de uso das telas</td>
              <td>Melhorar o app, sempre anonimizadas</td>
              <td>Consentimento (aviso de cookies)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 style={{ marginTop: 28 }}>2. O que não fazemos</h2>
      <ul>
        <li>Não guardamos número de cartão: o pagamento é feito por um parceiro especializado.</li>
        <li>Não vendemos nem compartilhamos seus dados para publicidade de terceiros.</li>
        <li>Não usamos rastreadores de anúncio.</li>
      </ul>

      <h2>3. Seus direitos</h2>
      <p>
        Em <strong>Meus dados</strong> você pode ver tudo o que guardamos, baixar uma cópia, revogar cada autorização separadamente e excluir a conta. Para corrigir um
        dado, fale com o encarregado de dados (DPO) pelo e-mail privacidade@raizesdonordeste.exemplo.
      </p>

      <h2>4. Totem de autoatendimento</h2>
      <p>
        O totem não pede login. Se você informar o celular para ganhar pontos, ele é usado só para localizar sua conta e não fica salvo no aparelho. Depois de 1 minuto
        sem uso, o totem apaga a sessão e volta ao início.
      </p>

      <h2>5. Segurança e retenção</h2>
      <p>
        Senhas são guardadas como hash irreversível, o acesso a dados pessoais pela equipe é registrado em auditoria e, quando a conta é excluída, os pedidos que
        precisam ser mantidos por lei ficam anonimizados.
      </p>
    </article>
  )
}
