import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight, Search, HeartPulse, ClipboardList, Star, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LanguageSwitcher from '../components/LanguageSwitcher'
import SchoolBrand from '../components/SchoolBrand'
import { SCHOOL } from '../data/school'

const demoAccounts = [
  { role: 'Administrator', email: 'admin@ecole-privee.ma', color: 'bg-brand-600' },
  { role: 'Teacher', email: 'teacher@ecole-privee.ma', color: 'bg-emerald-600' },
  { role: 'Student', email: 'student@ecole-privee.ma', color: 'bg-amber-500' },
  { role: 'Parent', email: 'parent@ecole-privee.ma', color: 'bg-rose-500' },
]

export default function Login() {
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('admin@ecole-privee.ma')
  const [password, setPassword] = useState('demo1234')
  const [name, setName] = useState('')
  const [role, setRole] = useState('parent')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await register({ name, email, password, role })
      navigate('/monitoring')
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-800 p-12 flex-col justify-between text-white">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute -bottom-40 -left-24 w-[500px] h-[500px] rounded-full bg-white/5" />
        <div className="relative">
          <SchoolBrand light />
        </div>

        <div className="relative max-w-lg">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold mb-6">
            <Sparkles size={14} /> Student follow-up, simplified
          </span>
          <h1 className="text-5xl font-extrabold leading-[1.15] tracking-tight">
            Every student. Every difficulty. Every follow-up.
          </h1>
          <p className="mt-5 text-white/70 text-base leading-relaxed">
            Search a student by name and see health issues, absences, academic difficulties and excellent progress in one clear file.
          </p>

          <div className="grid grid-cols-2 gap-3 mt-10">
            {[
              { icon: Search, title: 'Search by name', desc: 'Open the full follow-up file' },
              { icon: HeartPulse, title: 'Health & absences', desc: 'Never miss an alert' },
              { icon: ClipboardList, title: 'Follow-up timeline', desc: 'Track every action' },
              { icon: Star, title: 'Excellent students', desc: 'Celebrate progress' },
            ].map((f) => (
              <div key={f.title} className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
                <f.icon size={20} className="mb-2 text-white/90" />
                <p className="text-sm font-bold">{f.title}</p>
                <p className="text-xs text-white/60 mt-0.5">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-white/50">© 2026 {SCHOOL.name} · Casablanca, Morocco</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 bg-slate-50 relative">
        <div className="absolute top-5 right-5"><LanguageSwitcher /></div>
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-10"><SchoolBrand compact /></div>

          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            {mode === 'login' ? 'Welcome back' : 'Create an account'}
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            {mode === 'login' ? 'Sign in to access your student monitoring workspace.' : 'Create an account to start following students.'}
          </p>

          <div className="flex gap-1 p-1 rounded-xl bg-slate-200/60 mt-7 mb-6">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError('') }}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {m === 'login' ? 'Sign in' : 'Register'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
          )}

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="label">Full name</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required />
                </div>
                <div>
                  <label className="label">Account type</label>
                  <select className="input cursor-pointer" value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="parent">Parent</option>
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@ecole-privee.ma" required />
              </div>
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9 pr-10" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3 mt-2">
              {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
              <ArrowRight size={17} />
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Demo accounts</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((a) => (
                  <button
                    key={a.email}
                    onClick={() => { setEmail(a.email); setPassword('demo1234'); setError('') }}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-brand-300 hover:bg-brand-50/40 transition text-left"
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${a.color}`} />
                    <span className="text-xs font-semibold text-slate-700">{a.role}</span>
                  </button>
                ))}
              </div>
              <p className="text-center text-[11px] text-slate-400 mt-3">Password for all demo accounts: <span className="font-mono font-semibold text-slate-500">demo1234</span></p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
