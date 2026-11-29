// Mostra ao usuário em que ponto está a comunicação com o parceiro de pagamento.
// fase: 'pronto' | 'enviando' | 'aprovado' | 'recusado' | 'indisponivel' | 'sem-resposta'
export default function TrilhaPagamento({ fase }) {
  const enviou = fase !== 'pronto'
  const respondeu = ['aprovado', 'recusado'].includes(fase)
  const falhou = ['recusado', 'indisponivel', 'sem-resposta'].includes(fase)

  const passos = [
    { nome: 'Pedido registrado', texto: 'Seu pedido foi criado e aguarda pagamento.', estado: 'feito' },
    {
      nome: 'Solicitação enviada ao parceiro',
      texto: fase === 'indisponivel' ? 'O serviço de pagamento não respondeu.' : 'Enviamos só o valor e o número do pedido.',
      estado: fase === 'indisponivel' ? 'falhou' : enviou ? 'feito' : '',
    },
    {
      nome: 'Resposta do parceiro',
      texto:
        fase === 'enviando'
          ? 'Aguardando confirmação...'
          : fase === 'sem-resposta'
            ? 'Demorou mais que o normal. Nada foi cobrado em duplicidade.'
            : fase === 'recusado'
              ? 'Pagamento recusado.'
              : fase === 'aprovado'
                ? 'Pagamento aprovado.'
                : 'Aguardando envio.',
      estado: fase === 'enviando' ? 'atual' : respondeu && !falhou ? 'feito' : falhou && fase !== 'indisponivel' ? 'falhou' : '',
    },
    { nome: 'Pedido liberado para a cozinha', texto: 'Acontece assim que o pagamento é confirmado.', estado: fase === 'aprovado' ? 'feito' : '' },
  ]

  return (
    <ol className="trilha-pagamento" aria-label="Andamento do pagamento">
      {passos.map((p, i) => (
        <li key={p.nome} className={p.estado} aria-current={p.estado === 'atual' ? 'step' : undefined}>
          <span className="marco" aria-hidden="true">
            {p.estado === 'feito' ? '✓' : p.estado === 'falhou' ? '!' : i + 1}
          </span>
          <span>
            <strong>{p.nome}</strong>
            <small>{p.texto}</small>
          </span>
        </li>
      ))}
    </ol>
  )
}
