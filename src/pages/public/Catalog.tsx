import { Link, useSearchParams } from 'react-router-dom'
import FilterPanel from '../../components/FilterPanel.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import { occasions, products } from '../../data/sample.ts'

export default function Catalog() {
  const [params] = useSearchParams()
  const occasion = occasions.find((o) => o.slug === params.get('occasion'))
  return (
    <div className="wrap-wide py-10">
      <h1>{occasion ? occasion.name : 'All arrangements'}</h1>
      {occasion && (
        <p className="mb-4 flex flex-wrap items-center gap-2 text-[.9rem] text-stone">
          Filtered by
          <Link
            to="/catalog"
            aria-label={`Remove the ${occasion.name} filter`}
            className="inline-flex items-center gap-1.5 rounded-full border border-magenta/40 bg-blush px-3 py-0.5 font-bold text-magenta transition-[background-color,color,scale] duration-200 hover:bg-magenta hover:text-white active:scale-95"
          >
            Occasion: {occasion.name} <span aria-hidden="true">✕</span>
          </Link>
        </p>
      )}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
        <FilterPanel occasion={occasion} />
        <div>
          <p className="text-[.9rem] text-stone">Showing {products.length} arrangements</p>
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 min-[1000px]:grid-cols-3 min-[1250px]:grid-cols-4 min-[1500px]:grid-cols-5">
            {products.map((p) => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      </div>
    </div>
  )
}
