import { Link } from 'react-router-dom'
import { linkUrl } from '../lib/format.ts'
import { DELIVERY_HOURS, SHOP_NAME, SHOP_TAGLINE, shopContact, telUrl } from '../lib/shop-defaults.ts'
import { useSite } from '../lib/site-context.ts'
import Leaf from './Leaf.tsx'
import { InstagramIcon } from './SocialIcons.tsx'

const heading = 'mb-4 font-serif text-[1.2rem] font-normal text-[#f6c9dc]'
const link = 'text-white/85 underline-offset-4 hover:text-white hover:underline'

const explore = [
  { to: '/', label: 'Home' },
  { to: '/catalog', label: 'Catalog' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact and how to order' },
]

export default function Footer() {
  const { shop, options } = useSite()
  const { address, facebook, instagram, phones, hours } = shopContact(shop)
  return (
    <footer className="relative isolate mt-10 overflow-hidden bg-leaf text-white">
      {/* A thin magenta-to-blush line along the top edge, and pale leaves in the corners */}
      <div className="h-1 bg-[linear-gradient(90deg,#b3205f,#f6c9dc,#b3205f)]" aria-hidden="true" />
      <Leaf className="-bottom-3 -left-3 size-24 rotate-[200deg] text-white/10" />
      <Leaf className="-right-4 top-6 size-28 -rotate-[20deg] text-white/10" />

      <div className="wrap-wide relative grid grid-cols-1 gap-10 py-12 min-[760px]:grid-cols-2 min-[1000px]:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Link to="/" className="mb-4 inline-block rounded-2xl bg-white p-2 shadow-[0_6px_16px_rgba(0,0,0,.2)]">
            <img src="/logo.png" alt={SHOP_NAME} className="block h-16 w-auto" width="800" height="491" loading="lazy" />
          </Link>
          <p className="mb-3 max-w-[34ch] font-serif text-[1.15rem] text-[#f6c9dc] italic">{SHOP_TAGLINE}</p>
          <p className="mb-5 max-w-[40ch] text-[.95rem] text-white/80">
            Ready-made bouquets and arrangements, made-to-order designs, and flowers for weddings,
            funerals, inaugurations and ribbon cuttings.
          </p>
          <div className="flex flex-wrap gap-2">
          <a
            href={linkUrl(facebook)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-2 text-[.9rem] font-bold text-white hover:border-white hover:bg-white hover:text-leaf"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3Z" /></svg>
            Find us on Facebook
          </a>
          <a
            href={linkUrl(instagram)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/50 px-4 py-2 text-[.9rem] font-bold text-white hover:border-white hover:bg-white hover:text-leaf"
          >
            <InstagramIcon />
            Instagram
          </a>
          </div>
        </div>

        <nav aria-label="Footer">
          <h3 className={heading}>Explore</h3>
          <ul className="grid gap-2">
            {explore.map((e) => <li key={e.to}><Link to={e.to} className={link}>{e.label}</Link></li>)}
          </ul>
        </nav>

        <nav aria-label="Shop by occasion">
          <h3 className={heading}>Shop by occasion</h3>
          <ul className="grid gap-2">
            {options.occasions.slice(0, 6).map((o) => (
              <li key={o.id}><Link to={`/catalog?occasion=${o.id}`} className={link}>{o.name}</Link></li>
            ))}
            <li><Link to="/catalog" className={`${link} font-bold`}>See all arrangements →</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className={heading}>Visit and order</h3>
          <address className="mb-4 text-[.95rem] leading-relaxed text-white/85 not-italic">
            {address}
          </address>
          <dl className="m-0 grid gap-3 text-[.95rem]">
            <div><dt className="font-bold text-white">Phone</dt><dd className="m-0 grid gap-0.5 text-white/85">{phones.map((p) => <a key={p} href={telUrl(p)} className={link}>{p}</a>)}</dd></div>
            <div><dt className="font-bold text-white">Store hours</dt><dd className="m-0 whitespace-pre-line text-white/85">{hours}</dd></div>
            <div><dt className="font-bold text-white">Delivery</dt><dd className="m-0 text-white/85">{DELIVERY_HOURS.join(' · ')}</dd></div>
            <div><dt className="font-bold text-white">We accept</dt><dd className="m-0 text-white/85">GCash, BPI and PSBank transfer, cash</dd></div>
          </dl>
          <p className="mt-4 mb-0 max-w-[38ch] rounded-xl bg-white/10 px-4 py-3 text-[.85rem] text-white/85">
            Orders are made by phone or Messenger. There is no online ordering or payment on this website.
          </p>
        </div>
      </div>

      <div className="relative border-t border-white/15">
        <div className="wrap-wide flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-[.85rem] text-white/75">
          <p className="m-0 max-w-none">© {new Date().getFullYear()} {SHOP_NAME}. All rights reserved.</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <li><Link to="/terms" className={link}>Terms of Use</Link></li>
            <li><Link to="/privacy" className={link}>Privacy Policy</Link></li>
            <li><Link to="/admin/login" className={link}>Staff login</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
