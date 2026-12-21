import { Link } from 'react-router-dom'
import { products } from '../../data/sample.ts'

export default function Products() {
  return (
    <>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="m-0 mr-auto">Products</h1>
        <Link to="/admin/products/new" className="btn">Add product</Link>
      </div>
      <label className="field mb-4 max-w-[340px]">Search<input type="search" placeholder="Search products" /></label>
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
