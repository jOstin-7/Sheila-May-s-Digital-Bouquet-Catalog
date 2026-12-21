import { Link } from 'react-router-dom'

type Props = { id: number; name: string; price: number; flowers: number; available: boolean }

export default function ProductCard({ id, name, price, flowers, available }: Props) {
  return (
    <Link to={`/catalog/${id}`} className="block rounded-xl border border-line bg-white p-3 transition-shadow duration-200 hover:shadow-[0_8px_20px_rgba(138,22,72,.12)]">
      <div className="ph">Photo</div>
      <h3 className="mt-2.5 mb-0.5">{name}</h3>
      <p className="m-0 font-bold text-magenta">₱{price.toLocaleString()}</p>
      <p className="mb-1.5 text-[.9rem] text-stone">{flowers} flowers</p>
      <span className={`inline-block rounded-xs px-2 py-0.5 text-[.8rem] ${available ? 'bg-leaf-tint text-leaf' : 'bg-[#eee] text-stone'}`}>
        {available ? 'Available' : 'Out of stock'}
      </span>
    </Link>
  )
}
