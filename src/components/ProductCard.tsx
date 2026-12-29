import { Link } from 'react-router-dom'
import { trackEvent, type Product } from '../lib/api.ts'
import PriceTag from './PriceTag.tsx'

export default function ProductCard({ product: p }: { product: Product }) {
  return (
    <Link
      to={`/catalog/${p.id}`}
      onClick={() => trackEvent(p.id, 'card_click')}
      // A middle-click opens the arrangement in a new tab without firing onClick.
      onAuxClick={(e) => e.button === 1 && trackEvent(p.id, 'card_click')}
      className="mx-auto block w-[95%] min-w-0 sm:w-full rounded-xl border border-line bg-white p-2 transition-shadow sm:p-3 duration-200 hover:shadow-[0_8px_20px_rgba(138,22,72,.12)]"
    >
      {p.image ? (
        <img src={p.image} alt={p.name} loading="lazy" className="aspect-[4/5] w-full rounded-xs object-cover" />
      ) : (
        <div className="ph">No photo yet</div>
      )}
      <h3 className="mt-2 mb-0.5 line-clamp-2 text-[.9rem] leading-snug sm:mt-2.5 sm:text-[1.05rem]">{p.name}</h3>
      <p className={`m-0 text-[.9rem] font-bold sm:text-base ${p.price === 'Sold' ? 'text-stone' : 'text-magenta'}`}><PriceTag price={p.price} salePrice={p.salePrice} /></p>
      {p.available === false && <p className="mb-0 text-[.8rem] font-bold text-[#b42318] sm:text-[.9rem]">Not available</p>}
      {p.flowers !== null && <p className="mb-0 text-[.8rem] text-stone sm:text-[.9rem]">{p.flowers} flowers</p>}
    </Link>
  )
}
