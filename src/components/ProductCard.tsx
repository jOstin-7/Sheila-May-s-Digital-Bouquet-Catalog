import { Link } from 'react-router-dom'

type Props = { id: number; name: string; price: number; flowers: number; available: boolean }

export default function ProductCard({ id, name, price, flowers, available }: Props) {
  return (
    <Link to={`/catalog/${id}`} className="card">
      <div className="ph">Photo</div>
      <h3>{name}</h3>
      <p className="price">₱{price.toLocaleString()}</p>
      <p className="meta">{flowers} flowers</p>
      <span className={available ? 'tag' : 'tag out'}>{available ? 'Available' : 'Out of stock'}</span>
    </Link>
  )
}
