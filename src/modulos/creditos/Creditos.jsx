// Atribuição exigida pelas licenças Creative Commons das fotos do cardápio.
import creditos from '../../dados/creditos-fotos.json'
import { buscarItem } from '../../dados/cardapio'

const nomeDoItem = (id) => buscarItem(id)?.nome ?? id

export default function Creditos() {
  return (
    <article style={{ maxWidth: 880, margin: '0 auto' }}>
      <h1>Créditos das fotos</h1>
      <p>
        As fotos do cardápio são de terceiros, publicadas no Wikimedia Commons com licença livre. Foram reduzidas para
        480 px de largura; nenhuma outra alteração. Algumas ilustram o prato de forma aproximada, como a fruta no lugar
        do suco de cajá.
      </p>
      <div className="tabela-rolagem cartao">
        <table className="tabela-dados">
          <thead>
            <tr>
              <th>Item</th>
              <th>Autor</th>
              <th>Licença</th>
              <th>Original</th>
            </tr>
          </thead>
          <tbody>
            {creditos.map((c) => (
              <tr key={c.item}>
                <td>{nomeDoItem(c.item)}</td>
                <td>{c.autor}</td>
                <td>{c.licencaUrl ? <a href={c.licencaUrl}>{c.licenca}</a> : c.licenca}</td>
                <td>
                  <a href={c.fonte}>Wikimedia Commons</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}
