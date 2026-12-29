import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AskSeller from '../../components/AskSeller.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import ZoomImage from '../../components/ZoomImage.tsx'
import { ProductDetailSkeleton } from '../../components/Skeleton.tsx'
import { trackEvent, useApi, type ProductDetail as Detail } from '../../lib/api.ts'
import PriceTag from '../../components/PriceTag.tsx'

function Row({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null
  return (
    <>
      <dt>{label}</dt>
      <dd>{values.join(', ')}</dd>
    </>
  )
}

function Arrangement({ p }: { p: Detail }) {
  const [selected, setSelected] = useState(0)
  const counted = useRef(false)

  // One view per visit, even when React runs this effect twice while developing.
  useEffect(() => {
    if (counted.current) return
    counted.current = true
    trackEvent(p.id, 'view')
  }, [p.id])

  const main = p.pictures[selected] ?? p.pictures[0]
  return (
    <div className="wrap py-10">
      <p>
        <Link to="/catalog" aria-label="Back to catalog" title="Back to catalog" className="inline-grid size-10 place-items-center rounded-full border border-magenta/35 bg-white text-magenta transition-colors hover:bg-blush">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </Link>
      </p>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          {main ? (
            <ZoomImage key={main.id} src={main.src} alt={p.name} className="aspect-square w-full rounded-xs" />
          ) : (
            <div className="ph aspect-square">No photo yet</div>
          )}
          {p.pictures.length > 1 && (
            <div className="mt-2.5 grid grid-cols-4 gap-2.5">
              {p.pictures.map((pic, i) => (
                <button
                  key={pic.id}
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={main?.id === pic.id}
                  className={`overflow-hidden rounded-xs border-2 p-0 ${main?.id === pic.id ? 'border-magenta' : 'border-transparent'}`}
                >
                  <img src={pic.src} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <h1>{p.name}</h1>
          <p className={`mb-[.5em] text-[1.6rem] font-bold ${p.price === 'Sold' ? 'text-stone' : 'text-magenta'}`}><PriceTag price={p.price} salePrice={p.salePrice} /></p>
          {p.available === false && <p className="mb-[.5em] font-bold text-[#b42318]">Currently not available</p>}
          {p.description && <p className="text-justify hyphens-auto whitespace-pre-line">{p.description}</p>}
          <dl className="my-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1.5 [&_dt]:font-bold">
            {p.flowers !== null && <><dt>Number of flowers</dt><dd>{p.flowers}</dd></>}
            <Row label="Categories" values={p.categories} />
            <Row label="Occasions" values={p.occasions} />
            <Row label="Flower types" values={p.flowerTypes} />
            <Row label="Colors" values={p.colors} />
          </dl>
          <AskSeller id={p.id} name={p.name} price={p.salePrice ?? p.price} />
        </div>
      </div>
      {p.related.length > 0 && (
        <>
          <h2 className="mt-12">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-7 min-[760px]:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
            {p.related.map((x) => <ProductCard key={x.id} product={x} />)}
          </div>
        </>
      )}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { data, error, loading } = useApi<Detail>(`/products/${id}`)
  if (loading) return <ProductDetailSkeleton />
  if (error || !data) {
    return (
      <div className="wrap py-10">
        <h1>We couldn't find that arrangement</h1>
        <p>{error}</p>
        <p><Link to="/catalog" className="text-magenta">Back to catalog</Link></p>
      </div>
    )
  }
  return <Arrangement key={data.id} p={data} />
}
