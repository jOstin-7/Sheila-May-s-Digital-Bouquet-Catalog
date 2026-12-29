import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useStaff } from '../lib/staff-context.ts'

/** Pages only an admin may open. Staff are sent back to the dashboard (the server refuses them as well). */
export default function AdminOnly({ children }: { children: ReactNode }) {
  const staff = useStaff()
  if (staff?.role !== 'admin') return <Navigate to="/admin" replace />
  return children
}
