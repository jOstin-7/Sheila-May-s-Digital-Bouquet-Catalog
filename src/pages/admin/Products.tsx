import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi, type Product } from '../../lib/api.ts'
import { formatPrice } from '../../lib/format.ts'

export default function Products() {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 250)
    return () => clearTimeout(t)
  }, [text])
  const { data, error } = useApi<Product[]>(`/admin/products?q=${encodeURIComponent(query)}`)

  return (
    <>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="m-0 mr-auto">Products</h1>
        <Link to="/admin/products/new" className="btn btn-leaf">Add product</Link>
      </div>
      <label className="field mb-4 max-w-[340px]">Search<input type="search" placeholder="Search products" value={text} onChange={(e) => setText(e.target.value)} /></label>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      <table className="tbl">
        <thead><tr><th>Name</th><th>Categories</th><th>Flowers</th><th>Price</th><th></th></tr></thead>
        <tbody>
          {data?.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td><td>{p.categories.join(', ')}</td><td>{p.flowers ?? ''}</td><td>{formatPrice(p.price)}</td>
              <td className="text-right"><Link to={`/admin/products/${p.id}/edit`} className="rounded-full border border-magenta/35 px-3.5 py-1 text-[.85rem] font-bold text-magenta hover:bg-blush">Edit</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      {data && data.length === 0 && (
        <p className="text-stone">{query ? 'No products match your search.' : 'No products yet. Use "Add product" to add the first one.'}</p>
      )}
    </>
  )
}
