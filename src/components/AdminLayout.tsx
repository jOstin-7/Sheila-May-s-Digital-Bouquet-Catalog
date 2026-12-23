import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.ts'

const items = [
  ['/admin', 'Dashboard'],
  ['/admin/analytics', 'Analytics'],
  ['/admin/products', 'Products'],
  ['/admin/options', 'Filter options'],
  ['/admin/shop-info', 'Shop info'],
  ['/admin/present', 'Presentation mode'],
]

export default function AdminLayout() {
  const navigate = useNavigate()
  async function logout() {
    await api.post('/auth/logout').catch(() => {})
    navigate('/admin/login')
  }
  return (
    <div className="admin-shell grid min-h-svh grid-cols-1 lg:grid-cols-[250px_1fr]">
      {/* The same pink as the public header, with the same flower pill links */}
      <aside className="border-b border-[#ecbdd3] bg-header px-4 py-5 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <Link to="/admin" className="mb-4 flex items-center gap-3 lg:flex-col lg:items-start lg:gap-2">
          <img src="/logo.png" alt="Sheila May's Blossoms" className="block h-14 w-auto" width="800" height="491" />
          <span className="text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Staff area</span>
        </Link>
        <nav aria-label="Staff" className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className="nav-link">{label}</NavLink>
          ))}
        </nav>
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#ecbdd3] pt-4 lg:flex-col lg:gap-1">
          <Link to="/" className="nav-link">View public site</Link>
          <button type="button" onClick={logout} className="nav-link text-left">Log out</button>
        </div>
      </aside>
      <div className="min-w-0 p-5 lg:p-8"><Outlet /></div>
    </div>
  )
}
