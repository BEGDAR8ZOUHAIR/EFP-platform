import { useNavigate } from 'react-router-dom'
import { UserCircle, Mail, Shield, CalendarDays, Settings as SettingsIcon, KeyRound } from 'lucide-react'
import { PageHeader, Card, Badge, Avatar } from '../components/ui'
import { useApp, ROLES } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { role, user } = useApp()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const roleLabel = ROLES[role]?.label || role

  return (
    <>
      <PageHeader
        title="My Profile"
        subtitle="Your account details and workspace access."
        actions={[
          <button key="1" className="btn-secondary" onClick={() => navigate('/settings')}><SettingsIcon size={16} /> Account settings</button>,
          <button key="2" className="btn-primary" onClick={() => { logout(); navigate('/login') }}>Sign out</button>,
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 text-center">
          <Avatar initials={user.initials} color={user.color} size="lg" />
          <h2 className="text-xl font-bold text-slate-900 mt-4">{user.name}</h2>
          <Badge tone={role === 'admin' ? 'Primary' : role === 'teacher' ? 'Active' : role === 'student' ? 'Pending' : 'Overdue'}>{roleLabel}</Badge>
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3 text-left">
            <p className="flex items-center gap-3 text-sm text-slate-600"><Mail size={16} className="text-slate-400" /> <span className="truncate">{user.email || '—'}</span></p>
            <p className="flex items-center gap-3 text-sm text-slate-600"><Shield size={16} className="text-slate-400" /> {roleLabel} access</p>
            <p className="flex items-center gap-3 text-sm text-slate-600"><CalendarDays size={16} className="text-slate-400" /> Academic year 2025–2026</p>
          </div>
        </Card>

        <Card title="Quick actions" subtitle="Manage your account and workspace" className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: SettingsIcon, title: 'School & account settings', desc: 'Update profile, logo and preferences', path: '/settings' },
              { icon: KeyRound, title: 'Change password', desc: 'Update your login credentials', path: '/settings' },
              { icon: UserCircle, title: role === 'student' || role === 'parent' ? 'Student profile' : 'Users & access', desc: 'View account records', path: role === 'student' || role === 'parent' ? '/students/STU-1042' : '/users' },
              { icon: Shield, title: 'Audit log', desc: 'Review recent platform activity', path: '/audit' },
            ].map((a) => (
              <button key={a.title} onClick={() => navigate(a.path)} className="p-4 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/30 text-left transition">
                <a.icon size={20} className="text-brand-600 mb-2" />
                <p className="text-sm font-bold text-slate-800">{a.title}</p>
                <p className="text-xs text-slate-500 mt-1">{a.desc}</p>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
