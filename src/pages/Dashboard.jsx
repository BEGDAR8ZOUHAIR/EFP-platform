import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users, GraduationCap, School, CalendarCheck, Wallet, AlertTriangle,
  ArrowUpRight, Download, TrendingUp, Clock, Activity,
} from 'lucide-react'
import { api } from '../lib/api'
import { useCollection } from '../lib/useCollection'
import { SCHOOL } from '../data/school'
import { downloadCSV } from '../lib/export'
import { useApp } from '../context/AppContext'
import {
  stats, students, activities, enrollmentTrend, attendanceByDay,
  gradeDistribution, announcements,
} from '../data/mockData'
import { PageHeader, StatCard, Card, Badge, Avatar, SectionLink, ProgressBar } from '../components/ui'

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid #e2e8f0',
  boxShadow: '0 8px 24px rgba(0,0,0,.08)',
  fontSize: 12,
}

export default function Dashboard() {
  const { role, user, academicYear } = useApp()
  const navigate = useNavigate()
  const isAdmin = role === 'admin'
  const isTeacher = role === 'teacher'
  const isStudent = role === 'student'
  const [analytics, setAnalytics] = useState(null)
  const { items: studentList } = useCollection('/students', students)
  const { items: news } = useCollection('/announcements', announcements)

  useEffect(() => {
    api('/analytics').then(setAnalytics).catch(() => {})
  }, [])
  const a = analytics ? { ...stats, ...analytics } : stats

  const greeting = isStudent ? `Good morning, ${user.name.split(' ')[0]}!` : isTeacher ? `Welcome back, Mr. ${user.name.split(' ')[1]}` : `Welcome back, ${user.name.split(' ')[0]}!`

  return (
    <>
      <PageHeader
        title={greeting}
        subtitle={`Here’s what’s happening at ${SCHOOL.name} — ${academicYear} academic year.`}
        actions={isAdmin ? [
          <button key="1" className="btn-secondary" onClick={() => downloadCSV('school-summary.csv', studentList, [
            { label: 'ID', value: 'id' }, { label: 'Name', value: 'name' }, { label: 'Class', value: 'class' },
            { label: 'Average', value: 'average' }, { label: 'Attendance %', value: 'attendance' }, { label: 'Status', value: 'status' },
          ])}><Download size={16} /> Export report</button>,
          <button key="2" className="btn-primary" onClick={() => navigate('/monitoring')}><Activity size={16} /> Student monitoring</button>,
        ] : undefined}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {isAdmin ? (
          <>
            <StatCard label="Total students" value={a.totalStudents} change="+12.4%" icon={Users} iconColor="bg-brand-50 text-brand-600" />
            <StatCard label="Teaching staff" value={a.totalTeachers} change="+3.1%" icon={GraduationCap} iconColor="bg-emerald-50 text-emerald-600" />
            <StatCard label="Active classes" value={a.totalClasses} icon={School} iconColor="bg-violet-50 text-violet-600" />
            <StatCard label="Attendance rate" value={a.attendanceRate} suffix="%" change="+2.3%" icon={CalendarCheck} iconColor="bg-amber-50 text-amber-600" />
          </>
        ) : isTeacher ? (
          <>
            <StatCard label="My classes" value={4} icon={School} iconColor="bg-brand-50 text-brand-600" />
            <StatCard label="Students" value={96} icon={Users} iconColor="bg-emerald-50 text-emerald-600" />
            <StatCard label="Avg. class attendance" value="93.8" suffix="%" change="+1.8%" icon={CalendarCheck} iconColor="bg-amber-50 text-amber-600" />
            <StatCard label="Grades to enter" value={12} icon={Clock} iconColor="bg-rose-50 text-rose-600" />
          </>
        ) : (
          <>
            <StatCard label="My average" value={isStudent ? '15.8' : '15.8'} suffix="/20" change="+0.6" icon={TrendingUp} iconColor="bg-emerald-50 text-emerald-600" />
            <StatCard label="Attendance" value="96" suffix="%" change="+2%" icon={CalendarCheck} iconColor="bg-brand-50 text-brand-600" />
            <StatCard label="Assignments due" value={3} icon={Clock} iconColor="bg-amber-50 text-amber-600" />
            <StatCard label="Next exam" value="Apr 2" icon={School} iconColor="bg-violet-50 text-violet-600" />
          </>
        )}
      </div>

      {/* Alert for admins */}
      {isAdmin && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200/70">
          <div className="p-2 rounded-lg bg-amber-100 text-amber-700 shrink-0"><AlertTriangle size={18} /></div>
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900">{a.atRiskStudents} students need attention</p>
            <p className="text-xs text-amber-800 mt-0.5">Low attendance, health issues or declining grades detected. Open student monitoring to review each case.</p>
          </div>
          <button className="text-xs font-bold text-amber-800 hover:text-amber-950 whitespace-nowrap" onClick={() => navigate('/monitoring?filter=attention')}>Review monitoring →</button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        {/* Enrollment trend */}
        <Card
          title={isAdmin ? 'Enrollment growth' : 'Your performance trend'}
          subtitle={isAdmin ? 'Students enrolled over the academic year' : 'Average score over the last semesters'}
          className="xl:col-span-2"
          action={<SectionLink onClick={() => navigate('/analytics')}>View details</SectionLink>}
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={enrollmentTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: '#c7d2fe', strokeWidth: 2 }} />
                <Area type="monotone" dataKey="students" stroke="#6366f1" strokeWidth={3} fill="url(#colorStudents)" dot={{ fill: '#6366f1', r: 3 }} activeDot={{ r: 6 }} name="Students" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Grade distribution */}
        <Card title="Grade distribution" subtitle="Students by performance band">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={gradeDistribution} cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={3} dataKey="value" stroke="none">
                  {gradeDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {gradeDistribution.map((g) => (
              <div key={g.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: g.color }} />
                  {g.name}
                </div>
                <span className="font-bold text-slate-800">{g.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        {/* Attendance */}
        <Card title="Weekly attendance" subtitle="Present, absent and late counts" className="xl:col-span-2">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f8fafc' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                <Bar dataKey="present" name="Present" fill="#6366f1" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Bar dataKey="absent" name="Absent" fill="#f43f5e" radius={[5, 5, 0, 0]} maxBarSize={28} />
                <Bar dataKey="late" name="Late" fill="#f59e0b" radius={[5, 5, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top students */}
        <Card title="Top performers" subtitle="Highest averages this term" action={<SectionLink onClick={() => navigate('/students')}>All students</SectionLink>}>
          <div className="space-y-4">
            {studentList.slice(0, 4).map((s, i) => (
              <div key={s.id} className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/students/${s.id}`)}>
                <span className="w-5 text-xs font-bold text-slate-400">{i + 1}</span>
                <Avatar initials={s.name.split(' ').map((n) => n[0]).join('')} color={s.color} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 truncate">{s.name}</p>
                  <ProgressBar value={s.average * 5} color={i === 0 ? 'bg-brand-600' : i === 1 ? 'bg-emerald-500' : 'bg-slate-400'} className="mt-1.5" />
                </div>
                <span className="text-sm font-bold text-slate-700">{s.average}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent activity */}
        <Card title="Recent activity" subtitle="Latest events across the school" className="xl:col-span-2" action={<SectionLink onClick={() => navigate('/audit')}>View log</SectionLink>}>
          <div className="space-y-0">
            {activities.map((a, i) => (
              <div key={a.id} className="flex gap-3 relative pb-5 last:pb-0">
                {i !== activities.length - 1 && <span className="absolute left-[15px] top-8 bottom-0 w-px bg-slate-200" />}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  a.type === 'payment' ? 'bg-emerald-50 text-emerald-600' :
                  a.type === 'student' ? 'bg-brand-50 text-brand-600' :
                  a.type === 'attendance' ? 'bg-amber-50 text-amber-600' :
                  a.type === 'grade' ? 'bg-violet-50 text-violet-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  <ArrowUpRight size={15} />
                </div>
                <div className="pt-1">
                  <p className="text-sm text-slate-600" dangerouslySetInnerHTML={{ __html: a.text }} />
                  <p className="text-[11px] text-slate-400 mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming announcements */}
        <Card title="Announcements" subtitle="Latest school news" action={<SectionLink onClick={() => navigate('/announcements')}>All news</SectionLink>}>
          <div className="space-y-4">
            {news.slice(0, 3).map((a) => (
              <div key={a.id} onClick={() => navigate('/announcements')} className="p-3 rounded-xl hover:bg-slate-50 transition cursor-pointer border border-transparent hover:border-slate-100">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <Badge tone={a.category === 'Event' ? 'Primary' : a.category === 'Academic' ? 'Secondary' : undefined}>{a.category}</Badge>
                  <span className="text-[11px] text-slate-400">{new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
                <p className="text-sm font-semibold text-slate-800 leading-snug">{a.title}</p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{a.excerpt}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick stats footer */}
      {isAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          {[
            { label: 'Revenue this month', value: `${(a.revenueThisMonth / 1000).toFixed(1)}k MAD`, icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            { label: 'Pending invoices', value: a.pendingInvoices, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: 'At-risk students', value: a.atRiskStudents, icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50' },
          ].map((s) => (
            <div key={s.label} className="card p-4 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${s.bg} ${s.color}`}><s.icon size={20} /></div>
              <div>
                <p className="text-xl font-bold text-slate-900">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
