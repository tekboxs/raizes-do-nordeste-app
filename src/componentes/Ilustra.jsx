import creditos from '../dados/creditos-fotos.json'

const COM_FOTO = new Set(creditos.map((c) => c.item))

const FOTO_DA_CATEGORIA = {
  tapiocas: 'tapioca-queijo',
  cuscuz: 'cuscuz-ovo',
  pratos: 'baiao-de-dois',
  bolos: 'bolo-rolo',
  bebidas: 'cafe-coado',
  juninos: 'pamonha',
}

export default function Ilustra({ item, categoria, className = '', prioridade = false }) {
  const cat = item?.categoria ?? categoria ?? 'tapiocas'
  const id = COM_FOTO.has(item?.id) ? item.id : (FOTO_DA_CATEGORIA[cat] ?? 'tapioca-queijo')
  return (
    <span className={`ilustra ${className}`} aria-hidden="true">
      <img
        src={`${import.meta.env.BASE_URL}fotos/${id}.jpg`}
        alt=""
        loading={prioridade ? 'eager' : 'lazy'}
        fetchPriority={prioridade ? 'high' : 'auto'}
        decoding="async"
      />
    </span>
  )
}
