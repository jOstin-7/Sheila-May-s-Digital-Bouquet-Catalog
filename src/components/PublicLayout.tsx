import { Link, NavLink, Outlet } from 'react-router-dom'
import { occasions, shop } from '../data/sample.ts'

export default function PublicLayout() {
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
            className="absolute inset-x-0 top-[72px] hidden flex-col items-start gap-3.5 border-b border-[#ecbdd3] bg-header px-5 py-4 peer-checked:flex md:static md:flex md:flex-row md:items-center md:gap-[26px] md:border-0 md:bg-transparent md:p-0 [&_a.active]:border-b-2 [&_a.active]:border-magenta [&_a.active]:text-magenta"
            aria-label="Main"
          >
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/catalog">Catalog</NavLink>
            <div className="group relative">
              <button type="button" className="cursor-pointer hover:text-magenta">Occasions ▾</button>
              <ul className="dropdown-menu static block min-w-[230px] border-0 pt-1 pl-3 md:absolute md:top-full md:left-[-12px] md:hidden md:border md:border-line md:bg-white md:py-2 md:pl-0 md:group-focus-within:block md:group-hover:block">
                {occasions.map((o) => (
                  <li key={o.slug}><Link to={`/catalog?occasion=${o.slug}`} className="block px-4 py-2 hover:bg-blush">{o.name}</Link></li>
                ))}
              </ul>
            </div>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="mt-10 bg-leaf py-9 text-white">
        <div className="wrap grid grid-cols-1 gap-8 lg:grid-cols-3 [&_p]:mb-2">
          <div><h3>Sheila May's Blossoms Flower and Gift Shop</h3><p>{shop.address}</p></div>
          <div><h3>How to order</h3><p>Call {shop.phone} or message us on Messenger.</p></div>
          <div><h3>Store hours</h3><p>{shop.hours}</p><Link to="/admin/login" className="text-[.85rem] opacity-80">Staff</Link></div>
        </div>
      </footer>
    </>
  )
}
