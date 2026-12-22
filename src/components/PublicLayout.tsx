import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useSite } from '../lib/site-context.ts'

export default function PublicLayout() {
  const { shop, options } = useSite()
  const { occasions } = options
  const { pathname, search } = useLocation()
  // The occasion chosen in the catalog, if any, so the header can show it as selected.
  const selected = pathname === '/catalog' ? new URLSearchParams(search).get('occasion') : null
  // Picking an occasion (or any link) starts the new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search])
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#ecbdd3] bg-header">
        <div className="wrap-wide flex h-[72px] items-center gap-6">
          <Link to="/" className="mr-auto flex items-center gap-3">
            <img src="/logo.png" alt="Sheila May's Blossoms Flower & Gift Shop" className="block h-[60px] w-auto" width="800" height="491" />
            <span className="hidden leading-none sm:block" aria-hidden="true">
              <span className="block font-logo-serif text-[.95rem] tracking-[.02em] text-[#4f7a45]">Sheila May's</span>
              <span className="-my-0.5 block font-logo-script text-[2rem] text-[#b23d7b] italic">Blossoms</span>
              <span className="block font-logo-serif text-[.72rem] tracking-[.03em] text-[#a8366f]">Flower &amp; Gift Shop</span>
            </span>
          </Link>
          <input type="checkbox" id="nav-toggle" className="peer hidden" />
          <label htmlFor="nav-toggle" className="block cursor-pointer text-[1.6rem] md:hidden" aria-label="Open menu">☰</label>
          <nav
            className="absolute inset-x-0 top-[72px] hidden flex-col items-start gap-3.5 border-b border-[#ecbdd3] bg-header px-5 py-4 peer-checked:flex md:static md:flex md:flex-row md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0"
            aria-label="Main"
          >
            <NavLink to="/" end className="nav-link">Home</NavLink>
            <NavLink to="/catalog" className="nav-link">Catalog</NavLink>
            <div className="group relative">
              <button type="button" className={`nav-link${selected ? ' active' : ''}`}>Occasions ▾</button>
              <ul className="dropdown-menu static block min-w-[230px] border-0 pt-1 pl-3 md:absolute md:top-full md:left-0 md:hidden md:rounded-xl md:border md:border-line md:bg-white md:p-1.5 md:pl-1.5 md:shadow-[0_12px_28px_rgba(138,22,72,.18)] md:group-focus-within:block md:group-hover:block">
                {occasions.map((o) => (
                  <li key={o.id}>
                    <Link
                      to={`/catalog?occasion=${o.id}`}
                      aria-current={selected === String(o.id) ? 'page' : undefined}
                      className={`block rounded-lg px-4 py-2 hover:bg-blush ${selected === String(o.id) ? 'bg-blush font-bold text-magenta' : ''}`}
                    >
                      {o.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <NavLink to="/about" className="nav-link">About</NavLink>
            <NavLink to="/contact" className="nav-link">Contact</NavLink>
          </nav>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="mt-10 bg-leaf py-9 text-white">
        <div className="wrap grid grid-cols-1 gap-8 lg:grid-cols-3 [&_p]:mb-2">
          <div><h3>Sheila May's Blossoms Flower and Gift Shop</h3>{shop.address && <p>{shop.address}</p>}</div>
          <div><h3>How to order</h3><p>{shop.phone ? `Call ${shop.phone} or message us on Messenger.` : 'Message us on Messenger to order.'}</p></div>
          <div><h3>Store hours</h3><p className="whitespace-pre-line">{shop.hours || 'Store hours coming soon.'}</p><Link to="/admin/login" className="text-[.85rem] opacity-80">Staff</Link></div>
        </div>
      </footer>
    </>
  )
}
