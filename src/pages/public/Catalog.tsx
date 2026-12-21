import { useSearchParams } from 'react-router-dom'
import FilterPanel from '../../components/FilterPanel.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import { occasions, products } from '../../data/sample.ts'

export default function Catalog() {
  const [params] = useSearchParams()
  const occasion = occasions.find((o) => o.slug === params.get('occasion'))
  return (
    <div className="wrap section">
      <h1>{occasion ? occasion.name : 'All arrangements'}</h1>
      <div className="catalog">
        <FilterPanel />
        <div>
          <p className="meta">Showing {products.length} arrangements</p>
          <div className="grid">
            {products.map((p) => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      </div>
    </div>
  )
}
