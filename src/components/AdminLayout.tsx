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

const sideLink = 'block rounded px-3 py-2.5'

export default function AdminLayout() {
  const navigate = useNavigate()
  async function logout() {
    await api.post('/auth/logout').catch(() => {})
    navigate('/admin/login')
  }
  return (
    <div className="admin-shell grid min-h-screen grid-cols-1 lg:grid-cols-[230px_1fr]">
      <aside className="bg-leaf px-3.5 py-6 text-white">
        <h2>Staff area</h2>
        <nav aria-label="Staff" className="[&_a.active]:bg-white/20 [&_a.active]:font-bold">
          {items.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className={sideLink}>{label}</NavLink>
          ))}
        </nav>
        <button type="button" onClick={logout} className={`${sideLink} mt-3 w-full text-left opacity-85`}>Log out</button>
        <Link to="/" className={`${sideLink} mt-3 opacity-85`}>View public site</Link>
      </aside>
      <div className="p-8"><Outlet /></div>
    </div>
  )
}
