import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApi, type StaffUser } from '../lib/api.ts'
import { StaffContext } from '../lib/staff-context.ts'

/** Staff pages: sends visitors who are not logged in to the login page. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { data, loading } = useApi<StaffUser>('/auth/me')
  if (loading) return <div className="grid min-h-screen place-items-center text-stone">Loading…</div>
  if (!data) return <Navigate to="/admin/login" replace />
  return <StaffContext.Provider value={data}>{children}</StaffContext.Provider>
}
