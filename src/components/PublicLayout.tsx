import { Link, NavLink, Outlet } from 'react-router-dom'
import { occasions, shop } from '../data/sample.ts'

export default function PublicLayout() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-in">
          <Link to="/" className="brand">
            <span className="logo-ph" aria-hidden="true">Logo</span>
            <span className="brand-name">Sheila May's Blossoms</span>
          </Link>
          <input type="checkbox" id="nav-toggle" className="nav-toggle" />
          <label htmlFor="nav-toggle" className="burger" aria-label="Open menu">☰</label>
          <nav className="links" aria-label="Main">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/catalog">Catalog</NavLink>
            <div className="drop">
              <button type="button">Occasions ▾</button>
              <ul>
                {occasions.map((o) => (
                  <li key={o.slug}><Link to={`/catalog?occasion=${o.slug}`}>{o.name}</Link></li>
                ))}
              </ul>
            </div>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div><h3>Sheila May's Blossoms Flower and Gift Shop</h3><p>{shop.address}</p></div>
          <div><h3>How to order</h3><p>Call {shop.phone} or message us on Messenger.</p></div>
          <div><h3>Store hours</h3><p>{shop.hours}</p><Link to="/admin/login" className="staff">Staff</Link></div>
        </div>
      </footer>
    </>
  )
}
