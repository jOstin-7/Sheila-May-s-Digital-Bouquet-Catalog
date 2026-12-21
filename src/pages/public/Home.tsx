import { Link } from 'react-router-dom'
import FloatingPetals from '../../components/FloatingPetals.tsx'
import Leaf from '../../components/Leaf.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import { occasions, products } from '../../data/sample.ts'

export default function Home() {
  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-72px)] flex-col justify-center overflow-hidden bg-blush py-14">
        <FloatingPetals />
        <div className="wrap-wide relative z-10 grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
          <div>
            <p className="mb-[18px] text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Flower &amp; gift shop · Los Baños</p>
            <h1 className="mb-[.45em] font-serif text-[length:clamp(2.4rem,5.6vw,4.4rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">
              Flowers made fresh for <em className="whitespace-nowrap text-magenta italic">every occasion</em>
            </h1>
            <p className="mb-[1.8em] max-w-[46ch] text-[1.15rem] text-stone">
              Ready-made bouquets and gift arrangements, put together by hand and waiting for you
              to pick one out. Call or message us to order.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/catalog" className="btn btn-leaf rounded-full px-[1.7em] py-[.8em]">Browse the catalog</Link>
              <Link to="/contact" className="btn btn-ghost btn-leaf rounded-full px-[1.7em] py-[.8em]">How to order</Link>
            </div>
          </div>
          <div
            className="relative w-[min(80%,320px)] justify-self-center before:absolute before:inset-[14px_-12px_-14px_12px] before:rounded-[999px_999px_28px_28px] before:border-2 before:border-leaf lg:w-[min(100%,400px)] lg:before:inset-[18px_-18px_-18px_18px]"
            aria-hidden="true"
          >
            <div className="relative grid aspect-[4/5] place-items-center rounded-[999px_999px_28px_28px] bg-[linear-gradient(165deg,#F6C9DC,#E4F1EA)] text-[.95rem] text-stone shadow-[0_28px_50px_-12px_rgba(138,22,72,.35),0_10px_20px_rgba(35,32,31,.12)]">
              Bouquet photo
            </div>
            <span className="absolute -left-3 bottom-9 grid size-[84px] place-items-center rounded-full bg-leaf text-center text-[.78rem] leading-[1.15] font-bold tracking-[.06em] text-white uppercase shadow-[0_6px_16px_rgba(31,95,70,.25)] lg:-left-[22px] lg:size-24">
              Fresh<br />every<br />morning
            </span>
          </div>
        </div>
      </section>
      <section className="relative overflow-hidden bg-leaf-tint pt-6 pb-7 text-center" aria-labelledby="occ-title">
        {/* Leaves growing in from the left and right edges */}
        <Leaf className="-left-5 top-1 size-16 rotate-[20deg] text-leaf/25" />
        <Leaf className="-left-2 bottom-0 size-10 -rotate-[35deg] text-leaf/20" />
        <Leaf className="-right-5 top-2 size-16 -rotate-[200deg] text-leaf/25" />
        <Leaf className="-right-1 bottom-0 size-10 rotate-[150deg] text-leaf/20" />
        <div className="wrap relative">
          <h2 id="occ-title" className="mb-3 text-[.9rem] tracking-[.14em] text-leaf uppercase">Shop by occasion</h2>
          <ul className="flex flex-wrap justify-center gap-x-3.5 gap-y-2.5">
            {occasions.map((o) => (
              <li key={o.slug}>
                <Link
                  to={`/catalog?occasion=${o.slug}`}
                  className="block rounded-full border border-leaf/30 bg-white/60 px-5 py-[7px] text-[.95rem] font-bold text-leaf transition-[color,background-color,border-color,box-shadow,translate,scale] duration-200 ease-out hover:-translate-y-0.5 hover:border-leaf hover:bg-leaf hover:text-white hover:shadow-[0_6px_14px_rgba(31,95,70,.2)] active:translate-y-0 active:scale-95"
                >
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="px-5 py-10">
        <div className="wrap">
          <h2 className="mb-[.6em] font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Today's picks</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-7">
            {/* TODO: pick these at random based on the day; for now, the first four */}
            {products.slice(0, 4).map((p) => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      </section>
    </>
  )
}
