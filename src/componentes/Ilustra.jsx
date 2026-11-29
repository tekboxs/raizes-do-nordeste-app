// Foto de cada item do cardápio. Imagens com licença livre do Wikimedia Commons,
// reduzidas para 480 px; autoria e licença ficam em src/data/creditos-fotos.json.
import creditos from '../data/creditos-fotos.json'

const COM_FOTO = new Set(creditos.map((c) => c.item))

// item usado quando só a categoria é conhecida
const PADRAO = {
  tapiocas: 'tapioca-queijo',
  cuscuz: 'cuscuz-ovo',
  pratos: 'baiao-de-dois',
  bolos: 'bolo-rolo',
  bebidas: 'cafe-coado',
  juninos: 'pamonha',
}

export default function Ilustra({ item, categoria, className = '' }) {
  const cat = item?.categoria ?? categoria ?? 'tapiocas'
  const id = COM_FOTO.has(item?.id) ? item.id : (PADRAO[cat] ?? 'tapioca-queijo')
  return (
    <span className={`ilustra ${className}`} aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}fotos/${id}.jpg`} alt="" decoding="async" />
    </span>
  )
}
