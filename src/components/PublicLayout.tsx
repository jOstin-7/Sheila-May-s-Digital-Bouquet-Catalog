import { useEffect, useState, type CSSProperties } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApi, type Announcement } from '../lib/api.ts'
import { useSite } from '../lib/site-context.ts'
import AnnouncementBar from './AnnouncementBar.tsx'
import Footer from './Footer.tsx'

export default function PublicLayout() {
  const { options } = useSite()
  const { occasions } = options
  const { pathname, search } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  // On phones the occasions open and close by tapping. Wider screens use hover, so this is not needed there.
  const [occasionsOpen, setOccasionsOpen] = useState(false)
  const message = useApi<Announcement>('/announcement').data?.message ?? ''
  // The occasion chosen in the catalog, if any, so the header can show it as selected.
  const selected = pathname === '/catalog' ? new URLSearchParams(search).get('occasion') : null
  // Picking an occasion (or any link) starts the new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
    setMenuOpen(false)
    setOccasionsOpen(false)
  }, [pathname, search])
  return (
    // --announce-h lets full-screen sections leave room for the announcement bar.
    <div style={{ '--announce-h': message ? '72px' : '0px' } as CSSProperties}>
      <header className="sticky top-0 z-50 border-b border-[#ecbdd3] bg-header">
        <div className="wrap-left relative z-10 flex h-[72px] items-center gap-4 md:gap-6">
          <Link to="/" className="mr-auto flex items-center gap-3">
            <img src="/logo.png" alt="Sheila May's Blossoms Flower & Gift Shop" className="block h-[60px] w-auto" width="800" height="491" />
            <span className="hidden leading-none sm:block" aria-hidden="true">
              <span className="block font-logo-serif text-[.95rem] tracking-[.02em] text-[#4f7a45]">Sheila May's</span>
              <span className="-my-0.5 block font-logo-script text-[2rem] text-[#b23d7b] italic">Blossoms</span>
              <span className="block font-logo-serif text-[.72rem] tracking-[.03em] text-[#a8366f]">Flower &amp; Gift Shop</span>
            </span>
          </Link>
          <button
            type="button"
            className="block cursor-pointer text-[1.6rem] leading-none md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => {
              setMenuOpen((o) => !o)
              setOccasionsOpen(false)
            }}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
          <nav
            id="main-nav"
            className={`absolute inset-x-0 top-[72px] max-h-[calc(100svh-72px)] flex-col items-start gap-3.5 overflow-y-auto border-b border-[#ecbdd3] bg-header px-5 py-4 md:static md:flex md:max-h-none md:flex-row md:items-center md:gap-2 md:overflow-visible md:border-0 md:bg-transparent md:p-0 ${menuOpen ? 'flex' : 'hidden'}`}
            aria-label="Main"
          >
            <NavLink to="/" end className="nav-link">Home</NavLink>
            <NavLink to="/catalog" className="nav-link">Catalog</NavLink>
            <div className="group relative">
              <button
                type="button"
                className={`nav-link occasions-toggle${selected ? ' active' : ''}`}
                aria-expanded={occasionsOpen}
                aria-controls="occasion-menu"
                onClick={() => setOccasionsOpen((o) => !o)}
              >
                Occasions <span aria-hidden="true" className={`inline-block transition-[rotate] duration-200 ${occasionsOpen ? 'max-md:rotate-180' : ''}`}>▾</span>
              </button>
              <ul id="occasion-menu" className={`dropdown-menu static ${occasionsOpen ? 'block' : 'hidden'} min-w-[230px] border-0 pt-1 pl-3 md:absolute md:top-full md:left-0 md:hidden md:rounded-xl md:border md:border-line md:bg-white md:p-1.5 md:pl-1.5 md:shadow-[0_12px_28px_rgba(138,22,72,.18)] md:group-focus-within:block md:group-hover:block`}>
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
        {message && <AnnouncementBar message={message} />}
      </header>
      <main><Outlet /></main>
      <Footer />
    </div>
  )
}
