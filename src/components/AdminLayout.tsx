import { Link, NavLink, Outlet } from 'react-router-dom'

const items = [
  ['/admin', 'Dashboard'],
  ['/admin/analytics', 'Analytics'],
  ['/admin/products', 'Products'],
  ['/admin/options', 'Filter options'],
  ['/admin/shop-info', 'Shop info'],
  ['/admin/present', 'Presentation mode'],
]

export default function AdminLayout() {
  return (
    <div className="admin">
      <aside className="side">
        <h2>Staff area</h2>
        <nav aria-label="Staff">
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'}>{label}</NavLink>
          ))}
        </nav>
        <Link to="/admin/login" className="logout">Log out</Link>
        <Link to="/" className="logout">View public site</Link>
      </aside>
      <div className="main"><Outlet /></div>
    </div>
  )
}
