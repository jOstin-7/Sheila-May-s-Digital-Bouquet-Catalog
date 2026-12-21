import { Link } from 'react-router-dom'
import { products } from '../../data/sample.ts'

export default function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="stat"><b>{products.length}</b>Arrangements</div>
        <div className="stat"><b>{products.filter((p) => p.available).length}</b>Available</div>
        <div className="stat"><b>{products.filter((p) => !p.available).length}</b>Out of stock</div>
        <div className="stat"><b>128</b>Views this week</div>
      </div>
      <div className="toolbar">
        <Link to="/admin/products/new" className="btn">Add product</Link>
        <Link to="/admin/analytics" className="btn ghost">See analytics</Link>
        <Link to="/admin/present" className="btn ghost">Start presentation</Link>
      </div>
      <h2>Most viewed this week</h2>
      <table className="tbl">
        <thead><tr><th>Arrangement</th><th>Views</th></tr></thead>
        <tbody>{products.slice(0, 3).map((p, i) => <tr key={p.id}><td>{p.name}</td><td>{40 - i * 9}</td></tr>)}</tbody>
      </table>
    </>
  )
}
