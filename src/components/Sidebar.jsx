import { Link, useLocation } from 'react-router-dom'
import {
  Activity, AlertTriangle, Star, Users, ClipboardCheck, BookOpen,
  FileText, Bell, Settings, X, Sparkles,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import SchoolBrand from './SchoolBrand'

const ALL_ROLES = ['admin', 'teacher', 'student', 'parent']

export const navItems = [
  { path: '/monitoring', label: 'Student Monitoring', icon: Activity, roles: ALL_ROLES },
  { path: '/monitoring', query: 'filter=attention', label: 'Needs attention', icon: AlertTriangle, roles: ALL_ROLES },
  { path: '/monitoring', query: 'filter=excellent', label: 'Excellent students', icon: Star, roles: ALL_ROLES },
  { path: '/students', label: 'Students', icon: Users, roles: ['admin', 'teacher'] },
  { path: '/attendance', label: 'Attendance & absences', icon: ClipboardCheck, roles: ALL_ROLES },
  { path: '/grades', label: 'Grades & difficulties', icon: BookOpen, roles: ALL_ROLES },
  { path: '/documents', label: 'Student documents', icon: FileText, roles: ALL_ROLES },
  { path: '/notifications', label: 'Alerts', icon: Bell, roles: ALL_ROLES },
]

export const settingsItem = { path: '/settings', label: 'Settings', icon: Settings, roles: ALL_ROLES }

export default function Sidebar() {
  const { role, sidebarOpen, setSidebarOpen, user } = useApp()
  const location = useLocation()
  const visible = navItems.filter((item) => item.roles.includes(role))
  const showSettings = settingsItem.roles.includes(role)

  const isActive = (item) => {
    if (location.pathname !== item.path) return false
    const currentQuery = location.search.replace(/^\?/, '')
    if (item.path === '/monitoring') return currentQuery === (item.query || '')
    return true
  }

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <aside className={`fixed top-0 left-0 h-full w-[260px] bg-white border-r border-slate-200 z-50 flex flex-col transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          <SchoolBrand compact />
          <button className="lg:hidden text-slate-400 hover:text-slate-700" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Suivi workspace</p>
          <ul className="space-y-1">
            {visible.map((item) => {
              const to = item.query ? `${item.path}?${item.query}` : item.path
              const active = isActive(item)
              return (
                <li key={`${item.path}-${item.query || 'base'}`}>
                  <Link
                    to={to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      active
                        ? 'bg-brand-50 text-brand-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <item.icon size={18} strokeWidth={2} />
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          {showSettings && (
            <>
              <p className="px-3 mt-7 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Preferences</p>
              <Link
                to={settingsItem.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === settingsItem.path
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <settingsItem.icon size={18} strokeWidth={2} />
                {settingsItem.label}
              </Link>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-indigo-50 border border-brand-100 p-4">
            <div className="flex items-center gap-2 text-brand-700">
              <Sparkles size={16} />
              <p className="text-xs font-bold">Demo mode</p>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              You are viewing as <span className="font-semibold text-slate-700">{user.label}</span>. Switch roles from the top bar.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
