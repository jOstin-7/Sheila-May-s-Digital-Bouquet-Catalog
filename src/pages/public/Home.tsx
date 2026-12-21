import { Link } from 'react-router-dom'
import FloatingPetals from '../../components/FloatingPetals.tsx'
import Leaf from '../../components/Leaf.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import { flowerTypes, occasions, products } from '../../data/sample.ts'

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Shared by every card in the flower picker, including "Browse all", so they match:
// a tall arched card with a thin outer line, and a photo slot above the name.
const flowerCard =
  'flex h-full flex-col items-center gap-3 rounded-t-[999px] rounded-b-[28px] border border-magenta/35 bg-white px-2.5 pt-2.5 pb-4 text-center font-serif text-[1.05rem] text-ink outline outline-1 outline-offset-4 outline-magenta/15 transition-[color,border-color,outline-color,box-shadow,translate,scale] duration-200 ease-out hover:-translate-y-1 hover:border-magenta hover:text-magenta hover:outline-magenta/40 hover:shadow-[0_12px_24px_rgba(138,22,72,.16)] active:translate-y-0 active:scale-95'
const flowerSlot = 'grid aspect-[4/5] w-full place-items-center rounded-t-[999px] rounded-b-2xl'
const flowerName = 'flex min-h-[2.6rem] items-center'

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
      <section className="relative overflow-hidden bg-leaf-tint py-3 text-center" aria-labelledby="occ-title">
        {/* Leaves growing in from the left and right edges */}
        <Leaf className="-left-4 -top-1 size-12 rotate-[20deg] text-leaf/25" />
        <Leaf className="-left-1 -bottom-1 size-8 -rotate-[35deg] text-leaf/20" />
        <Leaf className="-right-4 -top-1 size-12 -rotate-[200deg] text-leaf/25" />
        <Leaf className="-right-1 -bottom-1 size-8 rotate-[150deg] text-leaf/20" />
        <div className="wrap-wide relative flex flex-col items-center gap-1.5">
          <h2 id="occ-title" className="m-0 shrink-0 text-[.9rem] tracking-[.14em] whitespace-nowrap text-leaf uppercase">Shop by occasion</h2>
          <ul className="flex max-w-full flex-nowrap justify-center-safe gap-2.5 overflow-x-auto px-1 py-1.5">
            {occasions.map((o) => (
              <li key={o.slug} className="shrink-0">
                <Link
                  to={`/catalog?occasion=${o.slug}`}
                  className="block rounded-full border border-leaf/30 bg-white/60 px-4 py-1 text-[.9rem] font-bold whitespace-nowrap text-leaf transition-[color,background-color,border-color,box-shadow,translate,scale] duration-200 ease-out hover:-translate-y-0.5 hover:border-leaf hover:bg-leaf hover:text-white hover:shadow-[0_6px_14px_rgba(31,95,70,.2)] active:translate-y-0 active:scale-95"
                >
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="py-14">
        <div className="wrap-wide">
          <h2 className="mb-[.6em] font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Today's picks</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-8">
            {/* TODO: pick these at random based on the day; for now, the first four */}
            {products.slice(0, 4).map((p) => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      </section>
      <section className="pb-16" aria-labelledby="flower-title">
        <div className="wrap-wide">
          <h2 id="flower-title" className="mb-[.6em] font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Choose your kind of flower</h2>
          {/* TODO: list every flower currently available in the database; for now, the static list */}
          <ul className="-mx-2 grid auto-cols-[minmax(130px,190px)] grid-flow-col justify-center-safe gap-6 overflow-x-auto px-2 pt-2 pb-5">
            {flowerTypes.map((f) => (
              <li key={f}>
                <Link to={`/catalog?flower=${slugify(f)}`} className={flowerCard}>
                  {/* TODO: replace this placeholder with a photo of the flower */}
                  <span className={`${flowerSlot} bg-[linear-gradient(160deg,#F6C9DC,#E4F1EA)] font-sans text-[.8rem] text-stone`} aria-hidden="true">Photo</span>
                  <span className={flowerName}>{f}</span>
                </Link>
              </li>
            ))}
            {/* Fixed: always the last card, same size and shape as the flowers */}
            <li>
              <Link to="/catalog" className={flowerCard}>
                <span className={`${flowerSlot} bg-leaf-tint font-sans text-[2rem] text-leaf`} aria-hidden="true">→</span>
                <span className={flowerName}>Browse all</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  )
}
