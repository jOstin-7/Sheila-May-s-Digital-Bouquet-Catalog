import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useApi, type StaffUser } from '../lib/api.ts'
import { PageLoader } from './Skeleton.tsx'
import { StaffContext } from '../lib/staff-context.ts'

/** Staff pages: sends visitors who are not logged in to the login page. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { data, loading } = useApi<StaffUser>('/auth/me')
  if (loading) return <PageLoader label="Checking your sign-in" />
  if (!data) return <Navigate to="/admin/login" replace />
  return <StaffContext.Provider value={data}>{children}</StaffContext.Provider>
}
