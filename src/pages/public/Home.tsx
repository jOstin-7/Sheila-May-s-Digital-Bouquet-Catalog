import ScrollHints from '../../components/ScrollHints.tsx'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Faq from '../../components/Faq.tsx'
import FitText from '../../components/FitText.tsx'
import FloatingPetals from '../../components/FloatingPetals.tsx'
import HeroSlideshow from '../../components/HeroSlideshow.tsx'
import Leaf from '../../components/Leaf.tsx'
import SeasonalSection from '../../components/SeasonalSection.tsx'
import ProductCard from '../../components/ProductCard.tsx'
import { ProductGridSkeleton } from '../../components/Skeleton.tsx'
import { InstagramIcon } from '../../components/SocialIcons.tsx'
import { useApi, type Option, type Product } from '../../lib/api.ts'
import { DELIVERY_NOTE, SHOP_ADDRESS, SHOP_HOURS, SHOP_INSTAGRAM } from '../../lib/shop-defaults.ts'
import { useSite } from '../../lib/site-context.ts'

// Shared by every card in the flower picker, including "Browse all", so they match:
// a tall arched card with a thin outer line, and a photo slot above the name.
const flowerCard =
  'flex h-full flex-col items-center gap-3 max-[759px]:gap-1.5 max-[759px]:px-1 max-[759px]:pt-1 max-[759px]:pb-2 max-[759px]:text-[.72rem] max-[759px]:leading-tight max-[759px]:outline-offset-2 rounded-t-[999px] rounded-b-[28px] border border-magenta/35 bg-white px-2.5 pt-2.5 pb-4 text-center font-serif text-[1.05rem] md:max-[1099px]:px-1 md:max-[1099px]:text-[.75rem] text-ink outline outline-1 outline-offset-4 outline-magenta/15 transition-[color,border-color,outline-color,box-shadow,translate,scale] duration-200 ease-out hover:-translate-y-1 hover:border-magenta hover:text-magenta hover:outline-magenta/40 hover:shadow-[0_12px_24px_rgba(138,22,72,.16)] active:translate-y-0 active:scale-95'
const flowerShape = 'aspect-[4/5] w-full rounded-t-[999px] rounded-b-2xl'
const flowerSlot = `grid place-items-center ${flowerShape}`
const flowerName = 'flex min-h-[2.6rem] max-[759px]:min-h-[2rem] max-w-full items-center w-full'

const FLOWERS_SHOWN = 7

/**
 * Turns a flower_picture value into an address the browser can load. Web links are kept as they are.
 * A bare file name is looked up in the uploads folder, and a path inside public/ is served from the site root.
 */
function photoUrl(source: string) {
  const s = source.trim().replace(/\\/g, '/')
  if (!s) return null
  if (/^(https?:|data:image\/)/i.test(s)) return s
  const inside = s.match(/(?:^|\/)(uploads\/.+)$/)?.[1] ?? s.match(/(?:^|\/)public\/(.+)$/)?.[1]
  if (inside) return `/${inside}`
  if (s.startsWith('/')) return s
  return s.includes('/') ? `/${s.replace(/^\.\//, '')}` : `/uploads/${s}`
}

/**
 * Every flower in random order, each with one of its photos at random. Flowers that an arrangement
 * uses come first. Phones can slide through them all; wider screens show the first seven.
 */
function pickFlowers(list: Option[]) {
  const shuffle = (items: Option[]) => {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[items[i], items[j]] = [items[j], items[i]]
    }
    return items
  }
  const pool = [...shuffle(list.filter((f) => f.uses > 0)), ...shuffle(list.filter((f) => f.uses === 0))]
  return pool.map((f) => ({
    id: f.id,
    name: f.name,
    image: f.images?.length ? photoUrl(f.images[Math.floor(Math.random() * f.images.length)] ?? '') : null,
  }))
}

/** The flower's photo, or the "Photo" placeholder when there is none (or it fails to load). */
function FlowerPhoto({ src }: { src: string | null }) {
  const [broken, setBroken] = useState(false)
  if (!src || broken) {
    return <span className={`${flowerSlot} bg-[linear-gradient(160deg,#F6C9DC,#E4F1EA)] font-sans text-[.8rem] text-stone`} aria-hidden="true">Photo</span>
  }
  return <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} className={`block object-cover ${flowerShape}`} />
}

// Icons for the pickup and delivery band. The text is built inside Home, from the shop details.
const iconProps = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const pickupIcon = <svg {...iconProps}><path d="M5 8h14l-1 11H6L5 8Z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>
const deliveryIcon = <svg {...iconProps}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></svg>
const facebookIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3Z" /></svg>
)

// Five cards across on wide screens, fewer as the screen narrows (same steps as the catalog).
// Cards are 5% smaller on phones only. While there are two columns (under 1000px), a lone last card sits in the middle instead of the left.
const cardGrid =
  'grid grid-cols-2 gap-3 sm:gap-8 min-[1000px]:grid-cols-3 min-[1250px]:grid-cols-4 min-[1500px]:grid-cols-5 ' +
  'max-[999px]:[&>:last-child:nth-child(odd)]:col-span-2 max-[999px]:[&>:last-child:nth-child(odd)]:justify-self-center ' +
  'max-[999px]:[&>:last-child:nth-child(odd)]:w-[calc((100%-.75rem)*.475)] ' +
  'sm:max-[999px]:[&>:last-child:nth-child(odd)]:w-[calc((100%-2rem)*.5)]'

// Stands in for an arrangement that has not been added yet. Same shape as a product card.
function PlaceholderCard() {
  return (
    <div className="mx-auto block w-[95%] min-w-0 sm:w-full rounded-xl border border-dashed border-line bg-white p-2 sm:p-3">
      <div className="ph">Photo</div>
      <h3 className="mt-2 mb-0.5 line-clamp-2 text-[.9rem] leading-snug sm:mt-2.5 sm:text-[1.05rem]">Premium arrangement</h3>
      <p className="m-0 text-[.9rem] font-bold text-magenta sm:text-base">₱ to be set</p>
      <p className="mb-1.5 text-[.8rem] text-stone sm:text-[.9rem]">Flower count to be set</p>
      <span className="inline-block rounded-xs bg-leaf-tint px-2 py-0.5 text-[.8rem] text-leaf">Coming soon</span>
    </div>
  )
}

export default function Home() {
  const { options, shop } = useSite()
  const { occasions } = options
  const { data: picks } = useApi<Product[]>('/products?pick=today&available=1&limit=5')
  const { data: popular } = useApi<Product[]>('/products?sort=popular&available=1&limit=5')
  // Premium for now means priced above P1,000. Priciest first, padded to five cards with placeholders.
  const { data: pricey } = useApi<Product[]>('/products?price=1000-2000&price=over-2000&available=1')
  const premium = [...(pricey ?? [])].sort((a, b) => Number(b.salePrice ?? b.price) - Number(a.salePrice ?? a.price)).slice(0, 5)
  const premiumSlots: (Product | null)[] = Array.from({ length: 5 }, (_, i) => premium[i] ?? null)
  const orderOptions = [
    {
      title: 'Pickup',
      note: `Pick up at the shop, ${shop.address || SHOP_ADDRESS}. Open ${shop.hours || SHOP_HOURS}.`,
      icon: pickupIcon,
    },
    { title: 'Delivery', note: `Morning (10:00 am – 12:00 pm) or afternoon (1:00 pm – 5:00 pm). ${DELIVERY_NOTE}`, icon: deliveryIcon },
  ]
  // Social media pages for the bottom band.
  const socials = [
    { name: 'Facebook page', href: 'https://www.facebook.com/FreshBlossomsLaguna', icon: facebookIcon },
    { name: 'Instagram', href: `https://${SHOP_INSTAGRAM}`, icon: <InstagramIcon /> },
  ]
  // A new random order on every visit, so every flower gets its turn.
  const flowers = useMemo(() => pickFlowers(options.flowerTypes), [options.flowerTypes])
  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-72px-var(--announce-h,0px))] flex-col justify-center overflow-hidden bg-blush py-14">
        <HeroSlideshow />
        <FloatingPetals />
        <div className="wrap-left pointer-events-none relative z-10 w-full">
          <div className="pointer-events-auto lg:max-w-[50%]">
            <p className="mb-[1.3em] text-[length:clamp(.75rem,.75vw,.94rem)] font-bold tracking-[.14em] text-leaf uppercase">Flower &amp; gift shop · Los Baños</p>
            <h1 className="mb-[.45em] font-serif text-[length:clamp(2.1rem,4.65vw,5.25rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">
              Flowers made fresh for <em className="whitespace-nowrap text-magenta italic">every occasion</em>
            </h1>
            <p className="mb-[1.8em] max-w-[46ch] text-[length:clamp(1.05rem,1.2vw,1.45rem)] text-stone">
              Ready-made bouquets and gift arrangements, put together by hand and waiting for you
              to pick one out. Call or message us to order.
            </p>
            <div className="flex flex-wrap gap-3 lg:gap-4">
              <Link to="/catalog" className="btn btn-leaf rounded-full px-[1.7em] py-[.8em] text-[length:clamp(.95rem,.9vw,1.1rem)]">Browse the catalog</Link>
              <Link to="/contact" className="btn btn-ghost btn-leaf rounded-full px-[1.7em] py-[.8em] text-[length:clamp(.95rem,.9vw,1.1rem)]">How to order</Link>
            </div>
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
          <h2 id="occ-title" className="m-0 shrink-0 text-[.95rem] font-extrabold tracking-[.14em] whitespace-nowrap text-leaf uppercase">Shop by occasion</h2>
          <ScrollHints>
            <ul className="flex max-w-full flex-nowrap justify-center-safe gap-2.5 overflow-x-auto px-1 py-1.5">
              {occasions.map((o) => (
                <li key={o.id} className="shrink-0">
                  <Link
                    to={`/catalog?occasion=${o.id}`}
                    className="block rounded-full border border-leaf/30 bg-white/60 px-4 py-1 text-[.9rem] font-bold whitespace-nowrap text-leaf transition-[color,background-color,border-color,box-shadow,translate,scale] duration-200 ease-out hover:-translate-y-0.5 hover:border-leaf hover:bg-leaf hover:text-white hover:shadow-[0_6px_14px_rgba(76,127,107,.2)] active:translate-y-0 active:scale-95"
                  >
                    {o.name}
                  </Link>
                </li>
              ))}
            </ul>
          </ScrollHints>
        </div>
      </section>
      <SeasonalSection />
      {(!picks || picks.length > 0) && (
        <section className="py-14">
          <div className="wrap-wide">
            <div className="mb-6">
              <h2 className="mb-1 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Today's picks</h2>
              <p className="m-0 text-stone">Fresh arrangements chosen for today.</p>
            </div>
            <div className={cardGrid}>
              {picks ? picks.map((p) => <ProductCard key={p.id} product={p} />) : <ProductGridSkeleton count={5} className="contents" />}
            </div>
          </div>
        </section>
      )}
      {/* Left out until something has been viewed. */}
      {(!popular || popular.length > 0) && (
        <section className="pb-14" aria-labelledby="popular-title">
          <div className="wrap-wide">
            <div className="mb-6">
              <h2 id="popular-title" className="mb-1 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Popular arrangements</h2>
              <p className="m-0 text-stone">The ones visitors have been looking at most lately.</p>
            </div>
            <div className={cardGrid}>
              {popular ? popular.map((p) => <ProductCard key={p.id} product={p} />) : <ProductGridSkeleton count={5} className="contents" />}
            </div>
          </div>
        </section>
      )}
      <section className="pb-14" aria-labelledby="premium-title">
        <div className="wrap-wide">
          <div className="mb-6">
            <h2 id="premium-title" className="mb-1 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Premium arrangements</h2>
            <p className="m-0 text-stone">Our finest work, made for the moments that matter most.</p>
          </div>
          <div className={cardGrid}>
            {/* TODO: use a premium flag once the database has one. For now: arrangements priced above P1,000, priciest first, padded to five with placeholders. */}
            {premiumSlots.map((p, i) => (p ? <ProductCard key={p.id} product={p} /> : <PlaceholderCard key={`soon-${i}`} />))}
          </div>
        </div>
      </section>
      <section className="relative overflow-hidden bg-leaf-tint py-4 text-center" aria-labelledby="order-title">
        {/* Leaves growing in from the left and right edges, like the occasion bar */}
        <Leaf className="-left-4 -top-1 size-12 -rotate-[10deg] text-leaf/25" />
        <Leaf className="-left-1 -bottom-1 size-8 rotate-[40deg] text-leaf/20" />
        <Leaf className="-right-4 -top-1 size-12 rotate-[200deg] text-leaf/25" />
        <Leaf className="-right-1 -bottom-1 size-8 -rotate-[140deg] text-leaf/20" />
        <div className="wrap-wide relative flex flex-col items-center gap-2.5">
          <h2 id="order-title" className="m-0 text-[.95rem] font-extrabold tracking-[.14em] text-leaf uppercase">Order pickup and delivery</h2>
          {/* PLACEHOLDER: replace with the real pickup and delivery details once confirmed */}
          <ul className="grid w-full max-w-[860px] grid-cols-1 gap-3 md:grid-cols-2">
            {orderOptions.map((o) => (
              <li
                key={o.title}
                className="flex items-center gap-3 rounded-2xl border border-leaf/30 bg-white/60 px-4 py-2.5 text-left transition-[border-color,box-shadow,translate] duration-200 ease-out hover:-translate-y-0.5 hover:border-leaf hover:shadow-[0_6px_14px_rgba(76,127,107,.15)]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-leaf" aria-hidden="true">{o.icon}</span>
                <span>
                  <span className="block font-bold text-leaf">{o.title}</span>
                  <span className="block text-[.9rem] text-stone">{o.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="pt-10 pb-16" aria-labelledby="flower-title">
        <div className="wrap-wide">
          <div className="mb-6">
            <h2 id="flower-title" className="mb-1 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Choose your kind of flower</h2>
            <p className="m-0 text-stone">Pick a flower to see every arrangement made with it.</p>
          </div>
          <ScrollHints>
          <ul
            className="grid grid-cols-8 gap-3 pt-2 pb-5 max-[759px]:flex max-[759px]:gap-2.5 max-[759px]:overflow-x-auto max-[759px]:px-1.5 max-[759px]:pb-3 max-[759px]:[scrollbar-width:none] max-[759px]:[&>li]:w-[22.5%] max-[759px]:[&>li]:shrink-0 max-[759px]:[overflow-anchor:none] min-[1100px]:gap-4"
          >
            {flowers.map((f, i) => (
              <li key={f.id} className={i < FLOWERS_SHOWN ? 'min-w-0' : 'min-w-0 min-[760px]:hidden'}>
                <Link to={`/catalog?flower=${f.id}`} className={flowerCard}>
                  <FlowerPhoto src={f.image} />
                  <span className={flowerName}><FitText>{f.name}</FitText></span>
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
          </ScrollHints>
        </div>
      </section>
      <Faq />
      {/* -mb-10 cancels the footer's top margin on this page only, so the band meets the footer */}
      <section className="relative isolate -mb-10 overflow-hidden bg-blush py-12 text-center" aria-labelledby="social-title">
        {/* The same drifting petals as the hero */}
        <FloatingPetals />
          {/* Soft pink leaves in the corners, to tie in with the other bands */}
          <Leaf className="-left-4 -top-1 size-16 rotate-[20deg] text-magenta/15" />
          <Leaf className="-left-1 -bottom-2 size-10 -rotate-[35deg] text-magenta/10" />
          <Leaf className="-right-4 -top-1 size-16 -rotate-[200deg] text-magenta/15" />
          <Leaf className="-right-1 -bottom-2 size-10 rotate-[150deg] text-magenta/10" />
          <div className="wrap-wide relative z-10 flex flex-col items-center gap-3">
            <img src="/logo.png" alt="" className="block h-auto w-[min(70%,260px)]" width="800" height="491" loading="lazy" />
            <h2 id="social-title" className="m-0 font-serif text-[length:clamp(1.6rem,3vw,2.2rem)] leading-[1.15] font-normal text-ink">Sheila May's Blossoms Flower &amp; Gift Shop</h2>
            <p className="m-0 max-w-[60ch] text-balance font-serif text-[1.15rem] text-magenta italic">Bringing joy through beautiful handcrafted flowers since 1996.</p>
            <p className="m-0 mt-2 max-w-[46ch] text-stone">Follow us for the latest arrangements and shop updates, or send us a message.</p>
            {/* To add another page (TikTok, say), add it to the socials list near the top of Home. */}
            <ul className="flex flex-wrap justify-center gap-3">
              {socials.map((l) => (
                <li key={l.name}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-leaf inline-flex items-center gap-2 rounded-full px-[1.5em] py-[.7em]">
                    {l.icon}
                    {l.name}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
    </>
  )
}
