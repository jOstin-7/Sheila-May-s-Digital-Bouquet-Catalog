import { Link } from 'react-router-dom'
import { products } from '../../data/sample.ts'

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="border border-line bg-white p-4 text-stone">
      <b className="block text-[2rem] text-ink">{value}</b>{label}
    </div>
  )
}

export default function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>
      <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
        <Stat value={products.length} label="Arrangements" />
        <Stat value={products.filter((p) => p.available).length} label="Available" />
        <Stat value={products.filter((p) => !p.available).length} label="Out of stock" />
        <Stat value={128} label="Views this week" />
      </div>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <Link to="/admin/products/new" className="btn">Add product</Link>
        <Link to="/admin/analytics" className="btn btn-ghost">See analytics</Link>
        <Link to="/admin/present" className="btn btn-ghost">Start presentation</Link>
      </div>
      <h2>Most viewed this week</h2>
      <table className="tbl">
        <thead><tr><th>Arrangement</th><th>Views</th></tr></thead>
        <tbody>{products.slice(0, 3).map((p, i) => <tr key={p.id}><td>{p.name}</td><td>{40 - i * 9}</td></tr>)}</tbody>
      </table>
    </>
  )
}
