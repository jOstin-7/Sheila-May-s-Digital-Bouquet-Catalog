import { Link, NavLink, Outlet } from 'react-router-dom'

const items = [
  ['/admin', 'Dashboard'],
  ['/admin/analytics', 'Analytics'],
  ['/admin/products', 'Products'],
  ['/admin/options', 'Filter options'],
  ['/admin/shop-info', 'Shop info'],
  ['/admin/present', 'Presentation mode'],
]

const sideLink = 'block rounded px-3 py-2.5'

export default function AdminLayout() {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[230px_1fr]">
      <aside className="bg-leaf px-3.5 py-6 text-white">
        <h2>Staff area</h2>
        <nav aria-label="Staff" className="[&_a.active]:bg-white/20 [&_a.active]:font-bold">
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className={sideLink}>{label}</NavLink>
          ))}
        </nav>
        <Link to="/admin/login" className={`${sideLink} mt-3 opacity-85`}>Log out</Link>
        <Link to="/" className={`${sideLink} mt-3 opacity-85`}>View public site</Link>
      </aside>
      <div className="bg-[#f8f6f7] p-8"><Outlet /></div>
    </div>
  )
}
