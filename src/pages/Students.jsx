import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Filter, Download, MoreHorizontal, Search, X, UserPlus } from 'lucide-react'
import { students, classes } from '../data/mockData'
import { PageHeader, Card, Badge, Avatar, Table, ProgressBar, EmptyState } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import { downloadCSV } from '../lib/export'

const levels = ['All levels', 'Primary', 'Middle', 'Secondary']
const PAGE_SIZE = 6

export default function Students() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('All levels')
  const [status, setStatus] = useState(() => (params.get('status') ? `${params.get('status')}` : 'All statuses'))
  const [minAttendance, setMinAttendance] = useState('')
  const [minAverage, setMinAverage] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [showModal, setShowModal] = useState(() => params.get('add') === '1')
  const [page, setPage] = useState(1)
  const { items: list, create, offline } = useCollection('/students', students)

  useEffect(() => { setPage(1) }, [query, level, status, minAttendance, minAverage])

  const filtered = list.filter((s) => {
    const matchQuery = `${s.name} ${s.id} ${s.email} ${s.class}`.toLowerCase().includes(query.toLowerCase())
    const matchLevel = level === 'All levels' || s.level === level
    const matchStatus = status === 'All statuses' || s.status === status
    const matchAttendance = !minAttendance || s.attendance >= Number(minAttendance)
    const matchAverage = !minAverage || (s.average || 0) >= Number(minAverage)
    return matchQuery && matchLevel && matchStatus && matchAttendance && matchAverage
  })
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const [form, setForm] = useState({ name: '', email: '', class: classes[0].name, parent: '' })

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    await create({
      id: `STU-${1050 + list.length}`,
      name: form.name,
      class: form.class,
      level: classes.find((c) => c.name === form.class)?.level || 'Primary',
      attendance: 100,
      average: 0,
      status: 'Active',
      parent: form.parent || '—',
      email: form.email || '—',
      phone: '—',
      joined: '2026-03-24',
      color: 'bg-brand-500',
      initials: form.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    })
    setForm({ name: '', email: '', class: classes[0].name, parent: '' })
    setShowModal(false)
  }

  return (
    <>
      <PageHeader
        title="Students"
        subtitle={`Manage enrollment, profiles and performance — ${list.length} students on record.${offline ? ' (offline demo data)' : ''}`}
        actions={[
          <button key="1" className="btn-secondary" onClick={() => downloadCSV('students.csv', filtered, [
            { label: 'ID', value: 'id' }, { label: 'Name', value: 'name' }, { label: 'Email', value: 'email' },
            { label: 'Class', value: 'class' }, { label: 'Attendance', value: 'attendance' },
            { label: 'Average', value: 'average' }, { label: 'Status', value: 'status' }, { label: 'Parent', value: 'parent' },
          ])}><Download size={16} /> Export</button>,
          <button key="2" className="btn-primary" onClick={() => setShowModal(true)}><UserPlus size={16} /> Enroll student</button>,
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total students', value: list.length, color: 'bg-brand-50 text-brand-600' },
          { label: 'Active', value: list.filter((s) => s.status === 'Active').length, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'At risk', value: list.filter((s) => s.status === 'At risk').length, color: 'bg-rose-50 text-rose-600' },
          { label: 'New this month', value: 12, color: 'bg-violet-50 text-violet-600' },
        ].map((s) => (
          <div key={s.label} className="card p-4 flex items-center gap-3.5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${s.color}`}>{s.value}</div>
            <p className="text-sm font-medium text-slate-600">{s.label}</p>
          </div>
        ))}
      </div>

      <Card title="Student directory" subtitle="Search and manage all enrolled students">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search by name, ID or email..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="input w-auto cursor-pointer" value={level} onChange={(e) => setLevel(e.target.value)}>
            {levels.map((l) => <option key={l}>{l}</option>)}
          </select>
          <select className="input w-auto cursor-pointer" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All statuses</option><option>Active</option><option>At risk</option>
          </select>
          <button className="btn-secondary" onClick={() => setShowFilters((v) => !v)}><Filter size={16} /> {showFilters ? 'Fewer filters' : 'More filters'}</button>
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-end gap-3 mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="min-w-[140px]"><label className="label">Min attendance %</label><input type="number" min="0" max="100" className="input" value={minAttendance} onChange={(e) => setMinAttendance(e.target.value)} placeholder="0" /></div>
            <div className="min-w-[140px]"><label className="label">Min average /20</label><input type="number" min="0" max="20" className="input" value={minAverage} onChange={(e) => setMinAverage(e.target.value)} placeholder="0" /></div>
            <button className="btn-secondary" onClick={() => { setMinAttendance(''); setMinAverage(''); setLevel('All levels'); setStatus('All statuses'); setQuery('') }}>Clear all</button>
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No students found" description="Try changing your search or filter criteria." />
        ) : (
          <Table headers={['Student', 'ID', 'Class', 'Attendance', 'Average', 'Status', '']}>
            {visible.map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70 transition">
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <Avatar initials={s.initials || s.name.split(' ').map((n) => n[0]).join('')} color={s.color} />
                    <div>
                      <button onClick={() => navigate(`/students/${s.id}`)} className="font-semibold text-slate-800 hover:text-brand-600 text-left">{s.name}</button>
                      <p className="text-xs text-slate-400">{s.email}</p>
                    </div>
                  </div>
                </td>
                <td className="table-td font-mono text-xs text-slate-500">{s.id}</td>
                <td className="table-td"><span className="font-medium text-slate-700">{s.class}</span></td>
                <td className="table-td">
                  <div className="flex items-center gap-2">
                    <ProgressBar value={s.attendance} color={s.attendance >= 90 ? 'bg-emerald-500' : s.attendance >= 80 ? 'bg-amber-500' : 'bg-rose-500'} className="w-16" />
                    <span className="text-xs font-semibold">{s.attendance}%</span>
                  </div>
                </td>
                <td className="table-td">
                  <span className={`font-bold ${s.average >= 14 ? 'text-emerald-600' : s.average >= 10 ? 'text-amber-600' : 'text-rose-600'}`}>
                    {s.average || '—'}
                  </span>
                </td>
                <td className="table-td"><Badge tone={s.status}>{s.status}</Badge></td>
                <td className="table-td">
                  <button onClick={() => navigate(`/students/${s.id}`)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="View profile"><MoreHorizontal size={18} /></button>
                </td>
              </tr>
            ))}
          </Table>
        )}
        <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">Showing {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} students</p>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-40">←</button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${page === i + 1 ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-100'}`}>{i + 1}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 disabled:opacity-40">→</button>
          </div>
        </div>
      </Card>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-in" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Enroll new student</h2>
                <p className="text-xs text-slate-500 mt-0.5">Add a student to the current academic year.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div><label className="label">Full name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Sara Bennani" required /></div>
              <div><label className="label">Email address</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="sara@student.ecole.ma" /></div>
              <div><label className="label">Class</label><select className="input cursor-pointer" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })}>{classes.map((c) => <option key={c.id}>{c.name}</option>)}</select></div>
              <div><label className="label">Parent / Guardian</label><input className="input" value={form.parent} onChange={(e) => setForm({ ...form, parent: e.target.value })} placeholder="Parent's full name" /></div>
              <div className="flex gap-2 pt-2">
                <button type="button" className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary flex-1"><Plus size={16} /> Enroll student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
