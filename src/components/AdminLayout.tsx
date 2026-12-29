import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.ts'
import { useStaff } from '../lib/staff-context.ts'
import Leaf from './Leaf.tsx'

const items = [
  ['/admin', 'Dashboard'],
  ['/admin/analytics', 'Analytics'],
  ['/admin/products', 'Arrangements'],
  ['/admin/options', 'Filter options'],
  ['/admin/archive', 'Archive'],
]
const present = ['/admin/present', 'Presentation mode']

export default function AdminLayout() {
  const navigate = useNavigate()
  const staff = useStaff()
  // Only an admin sees (and can open) the Seasonal section, Announcement, Accounts and Activity log pages.
  const links = staff?.role === 'admin' ? [...items, ['/admin/seasonal', 'Seasonal section'], ['/admin/announcement', 'Announcement'], ['/admin/accounts', 'Accounts'], ['/admin/activity', 'Activity log'], present] : [...items, present]
  async function logout() {
    await api.post('/auth/logout').catch(() => {})
    navigate('/admin/login')
  }
  return (
    <div className="admin-shell grid min-h-svh grid-cols-1 lg:grid-cols-[250px_1fr]">
      {/* The same green as the "Shop by occasion" band on the home page, with leaves growing in from the edges */}
      <aside className="admin-side relative overflow-hidden border-b border-leaf/20 bg-leaf-tint px-4 py-5 lg:sticky lg:top-0 lg:h-svh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <Leaf className="-left-4 top-2 size-14 rotate-[20deg] text-leaf/25" />
        <Leaf className="-right-4 top-24 size-12 -rotate-[200deg] text-leaf/20" />
        <Leaf className="-left-3 top-[46%] size-10 -rotate-[35deg] text-leaf/20" />
        <Leaf className="-right-3 bottom-24 size-12 rotate-[150deg] text-leaf/25" />
        <Leaf className="-left-4 bottom-2 size-14 rotate-[45deg] text-leaf/20" />
        <div className="relative">
        <Link to="/admin" className="mb-4 flex items-center gap-3 lg:flex-col lg:items-start lg:gap-2">
          <img src="/logo.png" alt="Sheila May's Blossoms" className="block h-14 w-auto" width="800" height="491" />
          <span className="text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Staff area</span>
        </Link>
        <nav aria-label="Staff" className="flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} className="nav-link">{label}</NavLink>
          ))}
        </nav>
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-leaf/20 pt-4 lg:flex-col lg:gap-1">
          <Link to="/" className="nav-link">View public site</Link>
          <button type="button" onClick={logout} className="nav-link text-left">Log out</button>
        </div>
        </div>
      </aside>
      <div className="min-w-0 p-5 lg:p-8"><Outlet /></div>
    </div>
  )
}
