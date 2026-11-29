export default function Selo({ className = 'marca-selo' }) {
  return <img className={className} src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" />
}
