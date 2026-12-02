import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, Users, Wallet, CalendarCheck, AlertTriangle, Activity } from 'lucide-react'
import { PageHeader, Card, StatCard } from '../components/ui'
import { api } from '../lib/api'

const tooltip = { borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }

export default function Analytics() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api('/analytics').then(setData).catch(() => setError(true))
  }, [])

  if (!data) {
    return <><PageHeader title="Analytics" subtitle="Deep insights into your school’s performance." /><Card>{error ? 'API unavailable. Start the backend to see analytics.' : 'Loading analytics...'}</Card></>
  }

  return (
    <>
      <PageHeader title="Analytics" subtitle="Deep insights into enrollment, performance and finance." />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Enrollment" value={data.students} change="+12.4%" icon={Users} iconColor="bg-brand-50 text-brand-600" />
        <StatCard label="Attendance rate" value={data.attendanceRate} suffix="%" change="+2.3%" icon={CalendarCheck} iconColor="bg-emerald-50 text-emerald-600" />
        <StatCard label="Collection rate" value={data.collectionRate} suffix="%" icon={Wallet} iconColor="bg-amber-50 text-amber-600" />
        <StatCard label="Average grade" value={data.averageGrade} suffix="/20" icon={TrendingUp} iconColor="bg-violet-50 text-violet-600" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <Card title="Revenue trend" subtitle="Monthly fees collected (MAD)">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.35} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={tooltip} />
                <Area type="monotone" dataKey="amount" name="Revenue" stroke="#10b981" strokeWidth={3} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Students by level" subtitle="Distribution across the school">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.byLevel} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} paddingAngle={3} label>
                  {['#6366f1', '#10b981', '#f59e0b'].map((c, i) => <Cell key={i} fill={c} />)}
                </Pie>
                <Tooltip contentStyle={tooltip} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Financial health" subtitle="Current academic year" className="xl:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Collected', value: data.collected },
                { name: 'Outstanding', value: data.outstanding },
              ]} margin={{ top: 20, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={tooltip} />
                <Bar dataKey="value" name="MAD" radius={[8, 8, 0, 0]} maxBarSize={90}>
                  <Cell fill="#10b981" /><Cell fill="#f43f5e" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Attention needed" subtitle="Items requiring action">
          <div className="space-y-4">
            {[
              { icon: AlertTriangle, label: 'At-risk students', value: data.atRisk, color: 'text-rose-600 bg-rose-50', path: '/students?status=At risk' },
              { icon: Wallet, label: 'Overdue invoices', value: data.overdueCount, color: 'text-amber-600 bg-amber-50', path: '/fees?status=Overdue' },
              { icon: Activity, label: 'Attendance gaps', value: `${100 - data.attendanceRate}%`, color: 'text-brand-600 bg-brand-50', path: '/attendance' },
            ].map((s) => (
              <button key={s.label} onClick={() => navigate(s.path)} className="w-full flex items-center gap-3 p-1.5 -m-1.5 rounded-xl hover:bg-slate-50 transition text-left">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}><s.icon size={19} /></div>
                <div className="flex-1"><p className="text-sm font-semibold text-slate-800">{s.label}</p><p className="text-xs text-slate-500 mt-0.5">Review and follow up</p></div>
                <span className="text-lg font-bold text-slate-900">{s.value}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
