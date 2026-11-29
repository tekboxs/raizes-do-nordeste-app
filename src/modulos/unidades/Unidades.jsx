import ListaUnidades from '../components/ListaUnidades'

export default function Unidades() {
  return (
    <>
      <p className="sobrelinha">Passo 1 de 4</p>
      <h1>Escolha a unidade</h1>
      <p>O cardápio, o estoque e o tempo de preparo dependem da loja onde você vai retirar.</p>
      <ListaUnidades />
    </>
  )
}
