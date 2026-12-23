import { createContext, useContext } from 'react'
import type { StaffUser } from './api.ts'

/** The logged-in staff member, available to every staff page. */
export const StaffContext = createContext<StaffUser | null>(null)
export const useStaff = () => useContext(StaffContext)
