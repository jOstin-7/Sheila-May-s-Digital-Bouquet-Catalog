import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useStaff } from '../lib/staff-context.ts'

/** Pages only the owner may open. Florists are sent back to the dashboard (the server refuses them as well). */
export default function OwnerOnly({ children }: { children: ReactNode }) {
  const staff = useStaff()
  if (staff?.role !== 'owner') return <Navigate to="/admin" replace />
  return children
}
