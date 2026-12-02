import { useState } from 'react'
import { Check, X, Clock, CalendarCheck, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { students, attendanceByDay, classes } from '../data/mockData'
import { PageHeader, Card, Badge, Avatar, ProgressBar } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useCollection } from '../lib/useCollection'
import { api } from '../lib/api'
import { downloadCSV } from '../lib/export'

const initialStatus = Object.fromEntries(students.map((s) => [s.id, 'present']))

export default function Attendance() {
  const { role } = useApp()
  const canMark = role === 'admin' || role === 'teacher'
  const [selectedClass, setSelectedClass] = useState('Grade 10 – A')
  const [statuses, setStatuses] = useState(initialStatus)
  const [date, setDate] = useState('2026-03-24')
  const { items: attendanceRecords, setItems: setAttendanceRecords } = useCollection('/attendance', [])

  const shiftDate = (days) => {
    const d = new Date(`${date}T12:00:00`)
    d.setDate(d.getDate() + days)
    setDate(d.toISOString().slice(0, 10))
  }

  const exportAttendance = () => {
    const rows = attendanceRecords.length
      ? attendanceRecords
      : classStudents.map((s) => ({ studentId: s.id, student: s.name, class: selectedClass, date, status: statuses[s.id] || 'present' }))
    downloadCSV(`attendance-${date}.csv`, rows, [
      { label: 'Student ID', value: 'studentId' }, { label: 'Student', value: 'student' },
      { label: 'Class', value: 'class' }, { label: 'Date', value: 'date' }, { label: 'Status', value: 'status' },
    ])
  }

  const saveAttendance = async () => {
    const records = classStudents.map((s) => ({
      id: `ATT-${s.id}-${date}`,
      studentId: s.id, student: s.name, class: selectedClass, date, status: statuses[s.id] || 'present',
    }))
    setAttendanceRecords((prev) => [...records, ...prev.filter((r) => r.date !== date || r.class !== selectedClass)])
    await api('/attendance/batch', { method: 'POST', body: { records } }).catch(() => {})
  }

  const classStudents = students.filter((s) => s.class === selectedClass)
  const counts = Object.values(statuses).reduce((acc, s) => ({ ...acc, [s]: (acc[s] || 0) + 1 }), {})
  const rate = Math.round(((counts.present || 0) / (classStudents.length || 1)) * 100)

  return (
    <>
      <PageHeader
        title="Attendance"
        subtitle={canMark ? 'Mark daily attendance and monitor participation.' : 'Track your attendance record and history.'}
        actions={[
          <button key="1" className="btn-secondary" onClick={exportAttendance}><Download size={16} /> Export</button>,
          canMark && <button key="2" className="btn-primary" onClick={saveAttendance}><CalendarCheck size={16} /> Save attendance</button>,
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Overall rate', value: '94.2%', color: 'bg-brand-50 text-brand-600' },
          { label: 'Present today', value: canMark ? counts.present || 0 : 232, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Absent today', value: canMark ? counts.absent || 0 : 9, color: 'bg-rose-50 text-rose-600' },
          { label: 'Late today', value: canMark ? counts.late || 0 : 5, color: 'bg-amber-50 text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="card p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg ${s.color}`}>{s.value.toString().charAt(0)}</div>
            <div><p className="text-xl font-bold text-slate-900">{s.value}</p><p className="text-xs text-slate-500">{s.label}</p></div>
          </div>
        ))}
      </div>

      {canMark && (
        <Card title="Mark daily attendance" subtitle="Select a class and date, then mark each student" className="mb-6">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <select className="input w-auto cursor-pointer" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
              {classes.map((c) => <option key={c.id}>{c.name}</option>)}
            </select>
            <div className="flex items-center gap-1">
              <button onClick={() => shiftDate(-1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronLeft size={16} /></button>
              <input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />
              <button onClick={() => shiftDate(1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronRight size={16} /></button>
            </div>
            <div className="ml-auto flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Present {counts.present || 0}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Absent {counts.absent || 0}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Late {counts.late || 0}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>Student</span><span className="hidden sm:block">Current rate</span><span className="text-right">Status</span>
            </div>
            {classStudents.length === 0 && <p className="p-5 text-sm text-slate-500">No students found in this class in the demo data.</p>}
            {classStudents.map((s) => (
              <div key={s.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_auto] items-center gap-4 px-4 py-3 border-t border-slate-100 hover:bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <Avatar initials={s.name.split(' ').map((n) => n[0]).join('')} color={s.color} size="sm" />
                  <div><p className="text-sm font-semibold text-slate-800">{s.name}</p><p className="text-[11px] text-slate-400">{s.id}</p></div>
                </div>
                <div className="hidden sm:flex items-center gap-2"><ProgressBar value={s.attendance} color="bg-emerald-500" className="w-16" /><span className="text-xs font-semibold">{s.attendance}%</span></div>
                <div className="flex gap-1 justify-end">
                  {[
                    { key: 'present', icon: Check, cls: 'bg-emerald-500 text-white', idle: 'text-emerald-600 hover:bg-emerald-50' },
                    { key: 'absent', icon: X, cls: 'bg-rose-500 text-white', idle: 'text-rose-600 hover:bg-rose-50' },
                    { key: 'late', icon: Clock, cls: 'bg-amber-500 text-white', idle: 'text-amber-600 hover:bg-amber-50' },
                  ].map(({ key, icon: Icon, cls, idle }) => (
                    <button
                      key={key}
                      onClick={() => setStatuses({ ...statuses, [s.id]: key })}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${statuses[s.id] === key ? cls : `${idle} bg-slate-50`}`}
                    >
                      <Icon size={15} strokeWidth={2.5} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">Marked rate for this class: <span className="font-bold text-slate-600">{rate}%</span></p>
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Weekly attendance" subtitle="School-wide attendance overview" className="xl:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="present" fill="#10b981" radius={[5, 5, 0, 0]} maxBarSize={36} />
                <Bar dataKey="absent" fill="#f43f5e" radius={[5, 5, 0, 0]} maxBarSize={36} />
                <Bar dataKey="late" fill="#f59e0b" radius={[5, 5, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Attendance summary" subtitle="This academic year">
          <div className="space-y-5">
            {[
              { label: 'Days present', value: 168, total: 178, color: 'bg-emerald-500' },
              { label: 'Days absent', value: 7, total: 178, color: 'bg-rose-500' },
              { label: 'Days late', value: 3, total: 178, color: 'bg-amber-500' },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-sm mb-1.5"><span className="text-slate-600">{s.label}</span><span className="font-bold text-slate-800">{s.value}</span></div>
                <ProgressBar value={(s.value / s.total) * 100} color={s.color} />
              </div>
            ))}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div><p className="text-xs text-slate-500">Your attendance rate</p><p className="text-2xl font-bold text-slate-900 mt-1">94.4%</p></div>
                <Badge tone="Active">Good standing</Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}
