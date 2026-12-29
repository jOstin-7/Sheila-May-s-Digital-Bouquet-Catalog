import { formatPrice } from '../lib/format.ts'

/** The price. With a discount, the original sits crossed out above the new one. Inherits the text style around it. */
export default function PriceTag({ price, salePrice }: { price: string; salePrice?: string | null }) {
  if (!salePrice) return <>{formatPrice(price)}</>
  return (
    <>
      <s className="block text-[.75em] font-normal opacity-60">
        <span className="sr-only">Original price </span>{formatPrice(price)}
      </s>
      <span className="block"><span className="sr-only">Discounted price </span>{formatPrice(salePrice)}</span>
    </>
  )
}
