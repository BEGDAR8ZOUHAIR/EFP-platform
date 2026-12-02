import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, ChevronDown, Menu, CalendarDays, LogOut, UserCircle, Settings } from 'lucide-react'
import { useApp, ROLES } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import { Avatar } from './ui'
import LanguageSwitcher from './LanguageSwitcher'

export default function Topbar() {
  const { setSidebarOpen, search, setSearch, academicYear, setAcademicYear, role, setRole, user } = useApp()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [roleOpen, setRoleOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [results, setResults] = useState({ students: [], teachers: [], classes: [], invoices: [] })
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim().length >= 2) {
        api(`/search?q=${encodeURIComponent(search)}`).then(setResults).catch(() => {})
      } else {
        setResults({ students: [], teachers: [], classes: [], invoices: [] })
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    api('/notifications').then(setNotifications).catch(() => {})
  }, [])

  const unread = notifications.filter((n) => !n.read).length

  const openResult = (path) => {
    setSearchOpen(false)
    setSearch('')
    navigate(path)
  }

  const groups = [
    { key: 'students', label: 'Students', path: (r) => `/monitoring?student=${r.id}` },
  ]
  const hasResults = groups.some((group) => results[group.key]?.length)

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur border-b border-slate-200 flex items-center gap-3 px-4 sm:px-6">
      <button className="lg:hidden text-slate-500 hover:text-slate-800" onClick={() => setSidebarOpen(true)}>
        <Menu size={22} />
      </button>
      <div className="sm:hidden"><LanguageSwitcher compact /></div>

      <div className="relative flex-1 max-w-md hidden sm:block">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-9 bg-slate-50/70 border-transparent focus:bg-white"
          placeholder="Search a student by name..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setSearchOpen(true) }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={(e) => { if (e.key === 'Escape') setSearchOpen(false) }}
        />
        {searchOpen && search.trim().length >= 2 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden fade-in">
            {hasResults ? (
              <div className="max-h-96 overflow-y-auto">
                {groups.map((g) => results[g.key]?.length ? (
                  <div key={g.key}>
                    <p className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">{g.label}</p>
                    {results[g.key].map((r) => (
                      <button key={r.id} onClick={() => openResult(g.path(r))} className="w-full px-4 py-2.5 text-left hover:bg-slate-50 flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-800 truncate">{r.label}</span>
                        <span className="text-[11px] text-slate-400 truncate">{r.sub}</span>
                      </button>
                    ))}
                  </div>
                ) : null)}
              </div>
            ) : (
              <p className="px-4 py-6 text-center text-xs text-slate-500">No matches for “{search}”</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
        <div className="hidden sm:block"><LanguageSwitcher /></div>
        <div className="relative hidden md:block">
          <CalendarDays size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select
            className="appearance-none pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500/30 cursor-pointer"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          >
            <option>2025–2026</option>
            <option>2024–2025</option>
            <option>2023–2024</option>
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>

        <div className="relative">
          <button
            onClick={() => { setRoleOpen(!roleOpen); setNotifOpen(false); setProfileOpen(false); setSearchOpen(false) }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition"
          >
            <span className={`hidden sm:inline text-xs font-semibold px-2 py-0.5 rounded-md ${user.color} text-white`}>
              {user.label}
            </span>
            <Avatar initials={user.initials} color={user.color} size="sm" />
            <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
          </button>
          {roleOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 z-50 fade-in">
              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">Preview as role</p>
              {Object.entries(ROLES).map(([key, r]) => (
                <button
                  key={key}
                  onClick={() => { setRole(key); setRoleOpen(false) }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition ${role === key ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <Avatar initials={r.initials} color={r.color} size="sm" />
                  <span className="text-left">{r.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setRoleOpen(false); setProfileOpen(false); setSearchOpen(false) }}
            className="relative p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition"
          >
            <Bell size={19} />
            {unread > 0 && <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full ring-2 ring-white flex items-center justify-center">{unread}</span>}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 fade-in overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <p className="font-bold text-sm">Notifications</p>
                <span className="badge bg-brand-50 text-brand-700">{unread} new</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {notifications.slice(0, 5).map((n) => (
                  <button key={n.id} onClick={() => { setNotifOpen(false); navigate('/notifications') }} className={`w-full px-4 py-3 text-left hover:bg-slate-50 ${n.read ? '' : 'bg-brand-50/40'}`}>
                    <p className="text-sm text-slate-700">{n.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{n.body}</p>
                  </button>
                ))}
                {notifications.length === 0 && <p className="px-4 py-6 text-center text-xs text-slate-500">No notifications yet.</p>}
              </div>
              <button onClick={() => { setNotifOpen(false); navigate('/notifications') }} className="w-full py-3 text-center text-xs font-semibold text-brand-600 hover:bg-brand-50">View all notifications</button>
            </div>
          )}
        </div>

        <div className="relative hidden sm:block">
          <button onClick={() => { setProfileOpen(!profileOpen); setRoleOpen(false); setNotifOpen(false); setSearchOpen(false) }} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100">
            <ChevronDown size={16} />
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 z-50 fade-in">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-sm font-bold text-slate-800">{user.name}</p>
                <p className="text-xs text-slate-400">{user.email || user.label}</p>
              </div>
              <button onClick={() => { setProfileOpen(false); navigate('/profile') }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-50">
                <UserCircle size={16} /> My profile
              </button>
              <button onClick={() => { setProfileOpen(false); navigate('/settings') }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-50">
                <Settings size={16} /> Account settings
              </button>
              <button onClick={() => { logout(); navigate('/login') }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50">
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
