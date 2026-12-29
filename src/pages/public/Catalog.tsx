import { Link, useSearchParams } from 'react-router-dom'
import FilterPanel from '../../components/FilterPanel.tsx'
import OccasionBanner from '../../components/OccasionBanner.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import { ProductGridSkeleton } from '../../components/Skeleton.tsx'
import { useApi, type Product, type SeasonalSection } from '../../lib/api.ts'
import { lookFor } from '../../lib/occasion-looks.ts'
import { themes } from '../../lib/seasonal-themes.ts'
import { useSite } from '../../lib/site-context.ts'

const gridClass = 'grid grid-cols-2 gap-3 sm:gap-5 min-[1000px]:grid-cols-3 min-[1250px]:grid-cols-4 min-[1500px]:grid-cols-5'

export default function Catalog() {
  const [params] = useSearchParams()
  const { options } = useSite()
  const filters = params.toString()
  const { data: products, error, loading } = useApi<Product[]>(`/products?${filters}`)

  const chosen = params.getAll('occasion')
  const occasion = chosen.length === 1 ? options.occasions.find((o) => String(o.id) === chosen[0]) : undefined

  // The banner is only for the occasion of the special section running today.
  const { data: season } = useApi<SeasonalSection | null>('/seasonal')
  const special = occasion && season?.occasionId === occasion.id ? season : undefined
  // An occasion with no look of its own gets the theme the admin chose for the section.
  const look = special && (lookFor(occasion!.name) ?? { ...(themes[special.theme] ?? themes.classic), tagline: special.message })

  return (
    <div className="wrap-wide py-6 sm:py-10">
      {occasion && look ? (
        <OccasionBanner name={occasion.name} look={look} />
      ) : (
        <h1 className="font-serif font-normal tracking-[-.01em]">{occasion ? occasion.name : 'All arrangements'}</h1>
      )}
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
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">
        <FilterPanel occasion={occasion} />
        <div aria-live="polite">
          {error && <p className="text-[#b42318]">{error}</p>}
          {!error && loading && !products && <ProductGridSkeleton count={8} className={gridClass} />}
          {products && (
            <>
              <p className="text-[.9rem] text-stone">
                Showing {products.length} {products.length === 1 ? 'arrangement' : 'arrangements'}
              </p>
              {products.length === 0 ? (
                <p>{filters ? 'No arrangements match these filters. Try removing one.' : 'New arrangements are coming soon. Please check back.'}</p>
              ) : (
                <div className={gridClass}>
                  {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
