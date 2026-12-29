import { Link } from 'react-router-dom'
import { useApi, type SeasonalSection as Season } from '../lib/api.ts'
import { themes } from '../lib/seasonal-themes.ts'
import ProductCard from './ProductCard.tsx'

// Where the decorations sit. The same spots for every theme; only the shape and color change.
const spots = [
  'left-[3%] top-6 size-9 -rotate-12', 'left-[14%] top-16 size-5 rotate-12', 'left-[24%] top-5 size-4 -rotate-6',
  'right-[24%] top-8 size-4 rotate-6', 'right-[13%] top-4 size-7 rotate-12', 'right-[3%] top-14 size-10 -rotate-12',
]

/** The themed band above "Today's picks". Shows nothing unless the admin has one running today. */
export default function SeasonalSection() {
  const { data } = useApi<Season | null>('/seasonal')
  if (!data) return null
  const theme = themes[data.theme] ?? themes.classic
  return (
    <section className={`relative overflow-hidden py-12 ${theme.band}`} aria-labelledby="season-title">
      {spots.map((spot) => (
        <svg key={spot} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={`pointer-events-none absolute ${spot} ${theme.decor}`}>
          <path d={theme.shape} />
        </svg>
      ))}
      <div className="wrap-wide relative">
        <div className="mb-7 text-center">
          <p className={`mx-auto mb-2 text-[.8rem] font-bold tracking-[.14em] uppercase ${theme.eyebrow}`}>{data.occasion}</p>
          <h2 id="season-title" className={`mb-2 font-serif text-[length:clamp(2rem,4.2vw,3.4rem)] leading-[1.1] font-normal tracking-[-.01em] ${theme.title}`}>{data.name}</h2>
          {data.message && <p className={`mx-auto mb-0 ${theme.text}`}>{data.message}</p>}
        </div>
        {data.products.length > 0 && (
          <div className="mb-7 flex flex-wrap justify-center gap-3 text-ink sm:gap-6">
            {data.products.map((p) => (
              <div key={p.id} className="w-[calc(50%-.375rem)] sm:w-[240px]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
        <p className="mx-auto mb-0 text-center">
          <Link to={`/catalog?occasion=${data.occasionId}`} className={`inline-block rounded-full px-[1.7em] py-[.8em] font-bold ${theme.button}`}>
            See all {data.occasion} arrangements
          </Link>
        </p>
      </div>
    </section>
  )
}
