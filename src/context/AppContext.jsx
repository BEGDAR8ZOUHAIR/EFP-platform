import { createContext, useContext, useState, useMemo, useEffect } from 'react'
import { useAuth } from './AuthContext'

const AppContext = createContext(null)

export const ROLES = {
  admin: { label: 'Administrator', name: 'Amira Benali', initials: 'AB', color: 'bg-brand-600' },
  teacher: { label: 'Teacher', name: 'Karim Haddad', initials: 'KH', color: 'bg-emerald-600' },
  student: { label: 'Student', name: 'Youssef Alami', initials: 'YA', color: 'bg-amber-500' },
  parent: { label: 'Parent', name: 'Nadia Alami', initials: 'NA', color: 'bg-rose-500' },
}

export function AppProvider({ children }) {
  const { user: authUser } = useAuth()
  const [role, setRole] = useState(authUser?.role || 'admin')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [academicYear, setAcademicYear] = useState('2025–2026')

  useEffect(() => {
    if (authUser) setRole(authUser.role)
  }, [authUser?.id, authUser?.role])

  const user = useMemo(() => {
    if (!authUser) return ROLES[role]
    return { ...ROLES[role], name: authUser.name, initials: authUser.initials, color: authUser.color, email: authUser.email }
  }, [authUser, role])

  const value = useMemo(
    () => ({ role, setRole, user, sidebarOpen, setSidebarOpen, search, setSearch, academicYear, setAcademicYear }),
    [role, user, sidebarOpen, search, academicYear],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
