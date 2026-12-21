import { Link } from 'react-router-dom'
import { products } from '../../data/sample.ts'

export default function Products() {
  return (
    <>
      <div className="toolbar">
        <h1>Products</h1>
        <Link to="/admin/products/new" className="btn">Add product</Link>
      </div>
      <label className="f narrow">Search<input type="search" placeholder="Search products" /></label>
      <table className="tbl">
        <thead><tr><th>Name</th><th>Categories</th><th>Flowers</th><th>Price</th><th>Available</th><th></th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td><td>{p.cats}</td><td>{p.flowers}</td><td>₱{p.price.toLocaleString()}</td>
              <td><input type="checkbox" defaultChecked={p.available} aria-label={`${p.name} available`} /></td>
              <td><Link to={`/admin/products/${p.id}/edit`}>Edit</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
