import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { School, Bell, Shield, Palette, Save, Upload, Check } from 'lucide-react'
import { PageHeader, Card, Avatar } from '../components/ui'
import { useApp } from '../context/AppContext'
import { api } from '../lib/api'
import Modal from '../components/Modal'
import { SCHOOL } from '../data/school'

const tabs = [
  { id: 'school', label: 'School profile', icon: School },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'access', label: 'Roles & access', icon: Shield },
  { id: 'appearance', label: 'Appearance', icon: Palette },
]

const notificationOptions = [
  ['New student enrollment', 'Get notified when a student is enrolled', 'enrollment'],
  ['Attendance alerts', 'Daily summary of absences and late arrivals', 'attendance'],
  ['Grade entry reminders', 'Reminders before grade deadlines', 'grades'],
  ['Overdue invoices', 'Alerts for unpaid fees', 'payments'],
  ['New messages', 'When someone sends you a message', 'messages'],
  ['Weekly reports', 'Summary email every Monday', 'weeklyReports'],
]

function Toggle({ checked, onChange }) {
  return (
    <input type="checkbox" checked={!!checked} onChange={onChange} className="w-9 h-5 appearance-none bg-slate-200 rounded-full checked:bg-brand-600 relative cursor-pointer transition-colors before:content-[''] before:absolute before:top-0.5 before:left-0.5 before:w-4 before:h-4 before:bg-white before:rounded-full before:transition-transform checked:before:translate-x-4" />
  )
}

export default function Settings() {
  const { user } = useApp()
  const navigate = useNavigate()
  const [active, setActive] = useState('school')
  const [saved, setSaved] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' })
  const [passwordMessage, setPasswordMessage] = useState('')
  const fileRef = useRef(null)
  const [school, setSchool] = useState({
    name: SCHOOL.name, nameArabic: SCHOOL.nameArabic, logo: SCHOOL.logo, registration: 'EP-2020-0148',
    email: 'contact@ecole-privee.ma', phone: '+212 5 22 33 44 55',
    address: '12 Avenue des Écoles, Casablanca', website: 'www.ecole-privee.ma',
    academicYear: '2025–2026', primaryColor: '#6366f1', language: 'English', timezone: 'Africa/Casablanca',
  })
  const [prefs, setPrefs] = useState({})

  useEffect(() => {
    api('/settings').then((s) => {
      if (s?.id) {
        setSchool((prev) => ({ ...prev, ...s, logo: s.logo || prev.logo }))
        if (s.notificationPrefs) setPrefs(s.notificationPrefs)
      }
    }).catch(() => {})
  }, [])

  const handleSave = async () => {
    await api('/settings', { method: 'PUT', body: school }).catch(() => {})
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const uploadLogo = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { alert('Logo must be smaller than 2MB.'); return }
    const reader = new FileReader()
    reader.onload = async () => {
      const updated = { ...school, logo: reader.result }
      setSchool(updated)
      await api('/settings', { method: 'PUT', body: updated }).catch(() => {})
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
    reader.readAsDataURL(file)
  }

  const togglePref = async (key) => {
    const next = { ...prefs, [key]: !prefs[key] }
    setPrefs(next)
    await api('/settings/preferences', { method: 'PUT', body: next }).catch(() => {})
  }

  const changePassword = async (e) => {
    e.preventDefault()
    setPasswordMessage('')
    try {
      await api('/auth/change-password', { method: 'POST', body: passwordForm })
      setPasswordMessage('Password updated successfully.')
      setPasswordForm({ currentPassword: '', newPassword: '' })
      setTimeout(() => setPasswordOpen(false), 1200)
    } catch (err) {
      setPasswordMessage(err.message)
    }
  }

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Configure your school profile and platform preferences."
        actions={[
          <button key="1" className="btn-primary" onClick={handleSave}>{saved ? <><Check size={16} /> Saved!</> : <><Save size={16} /> Save changes</>}</button>,
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="p-3 h-fit">
          <nav className="space-y-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${active === t.id ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                <t.icon size={18} /> {t.label}
              </button>
            ))}
          </nav>
        </Card>

        <div className="lg:col-span-3 space-y-6">
          {active === 'school' && (
            <>
              <Card title="School information" subtitle="Basic details shown across the platform">
                <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-slate-50">
                  {school.logo ? (
                    <img src={school.logo} alt="School logo" className="w-16 h-16 rounded-2xl object-cover border border-slate-200" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xl font-extrabold">EF</div>
                  )}
                  <div>
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg" className="hidden" onChange={uploadLogo} />
                    <button className="btn-secondary text-xs" onClick={() => fileRef.current?.click()}><Upload size={14} /> Upload logo</button>
                    <p className="text-[11px] text-slate-400 mt-1.5">PNG or JPG, max 2MB. Recommended 256×256px.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['name', 'School name'],
                    ['nameArabic', 'School name (Arabic)'],
                    ['registration', 'Registration number'],
                    ['email', 'Email'],
                    ['phone', 'Phone'],
                    ['address', 'Address'],
                    ['website', 'Website'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="label">{label}</label>
                      <input className="input" value={school[key] || ''} onChange={(e) => setSchool({ ...school, [key]: e.target.value })} />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="label">Academic year</label>
                    <select className="input cursor-pointer" value={school.academicYear} onChange={(e) => setSchool({ ...school, academicYear: e.target.value })}>
                      <option>2025–2026</option><option>2026–2027</option>
                    </select>
                  </div>
                </div>
              </Card>

              <Card title="Administrator account" subtitle="Your personal account details">
                <div className="flex items-center gap-4">
                  <Avatar initials={user.initials} color={user.color} size="lg" />
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{user.name}</p>
                    <p className="text-sm text-slate-500">{user.email}</p>
                  </div>
                  <button className="btn-secondary" onClick={() => setPasswordOpen(true)}>Change password</button>
                </div>
              </Card>
            </>
          )}

          {active === 'notifications' && (
            <Card title="Notification preferences" subtitle="Choose which events trigger alerts">
              <div className="space-y-0 divide-y divide-slate-100">
                {notificationOptions.map(([title, desc, key]) => (
                  <label key={key} className="flex items-center justify-between py-4 cursor-pointer">
                    <div><p className="text-sm font-semibold text-slate-800">{title}</p><p className="text-xs text-slate-500 mt-0.5">{desc}</p></div>
                    <Toggle checked={prefs[key]} onChange={() => togglePref(key)} />
                  </label>
                ))}
              </div>
            </Card>
          )}

          {active === 'access' && (
            <Card title="Roles & permissions" subtitle="Control what each role can access">
              <div className="space-y-4">
                {[
                  { role: 'Administrator', path: '/users', desc: 'Full access to all modules and settings', people: 2, color: 'bg-brand-600' },
                  { role: 'Teacher', path: '/users', desc: 'Manage classes, attendance and grades', people: 32, color: 'bg-emerald-600' },
                  { role: 'Student', path: '/users', desc: 'View grades, timetable and assignments', people: 248, color: 'bg-amber-500' },
                  { role: 'Parent', path: '/users', desc: 'View child progress, fees and messages', people: 210, color: 'bg-rose-500' },
                ].map((r) => (
                  <div key={r.role} className="flex items-center gap-4 p-4 rounded-xl border border-slate-200">
                    <div className={`w-3 h-10 rounded-full ${r.color}`} />
                    <div className="flex-1"><p className="font-bold text-slate-800 text-sm">{r.role}</p><p className="text-xs text-slate-500 mt-0.5">{r.desc}</p></div>
                    <span className="text-xs font-semibold text-slate-500">{r.people} users</span>
                    <button className="btn-secondary text-xs" onClick={() => navigate(r.path)}>Manage</button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {active === 'appearance' && (
            <Card title="Appearance" subtitle="Customize the look and feel of your platform">
              <div className="space-y-6">
                <div>
                  <p className="label">Primary color</p>
                  <div className="flex gap-3">
                    {['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'].map((c) => (
                      <button key={c} onClick={() => setSchool({ ...school, primaryColor: c })} className={`w-10 h-10 rounded-xl ring-offset-2 transition ${school.primaryColor === c ? 'ring-2 ring-slate-400' : 'hover:scale-110'}`} style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="label">Language</p>
                  <select className="input w-auto cursor-pointer" value={school.language || 'English'} onChange={(e) => setSchool({ ...school, language: e.target.value })}><option>English</option><option>Français</option><option>العربية</option></select>
                </div>
                <div>
                  <p className="label">Timezone</p>
                  <select className="input w-auto cursor-pointer" value={school.timezone || 'Africa/Casablanca'} onChange={(e) => setSchool({ ...school, timezone: e.target.value })}>
                    <option>Africa/Casablanca</option><option>Europe/Paris</option><option>UTC</option>
                  </select>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal open={passwordOpen} title="Change password" subtitle="Update your account credentials" onClose={() => setPasswordOpen(false)}>
        <form onSubmit={changePassword} className="space-y-4">
          <div><label className="label">Current password</label><input type="password" className="input" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required /></div>
          <div><label className="label">New password</label><input type="password" className="input" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} minLength="6" required /></div>
          {passwordMessage && <p className={`text-xs ${passwordMessage.includes('success') ? 'text-emerald-600' : 'text-rose-600'}`}>{passwordMessage}</p>}
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setPasswordOpen(false)}>Cancel</button>
            <button className="btn-primary flex-1">Update password</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
