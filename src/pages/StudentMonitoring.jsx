import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Search, Plus, HeartPulse, CalendarX, Star, BookOpen, AlertTriangle,
  MessageSquare, CheckCircle2, ArrowRight, Filter, X, Users,
  Sparkles, Activity, UserRound,
} from 'lucide-react'
import { PageHeader, Card, Badge, Avatar, ProgressBar, EmptyState } from '../components/ui'
import Modal from '../components/Modal'
import { useCollection } from '../lib/useCollection'
import { useApp } from '../context/AppContext'
import { students as fallbackStudents, trackingRecords } from '../data/mockData'

const CATEGORIES = [
  { id: 'All', label: 'All categories', icon: Filter },
  { id: 'Difficulty', label: 'Difficulty', icon: BookOpen },
  { id: 'Health', label: 'Health', icon: HeartPulse },
  { id: 'Absence', label: 'Absence', icon: CalendarX },
  { id: 'Behaviour', label: 'Behaviour', icon: AlertTriangle },
  { id: 'Excellence', label: 'Excellence', icon: Star },
]

const CATEGORY_STYLE = {
  Difficulty: { card: 'border-amber-200 bg-amber-50/60', icon: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  Health: { card: 'border-rose-200 bg-rose-50/60', icon: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
  Absence: { card: 'border-sky-200 bg-sky-50/60', icon: 'bg-sky-100 text-sky-700', dot: 'bg-sky-500' },
  Behaviour: { card: 'border-violet-200 bg-violet-50/60', icon: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
  Excellence: { card: 'border-emerald-200 bg-emerald-50/60', icon: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
}

const STATUS_STYLE = {
  Open: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  Monitoring: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  Ongoing: 'bg-brand-50 text-brand-700 ring-1 ring-brand-600/20',
}

const SEVERITY_STYLE = {
  High: 'bg-rose-50 text-rose-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-slate-100 text-slate-600',
  Positive: 'bg-emerald-50 text-emerald-700',
}

const today = () => new Date().toISOString().slice(0, 10)

function categoryMeta(category) {
  return CATEGORIES.find((item) => item.id === category) || CATEGORIES[1]
}

function StatusPill({ status }) {
  return <span className={`badge ${STATUS_STYLE[status] || 'bg-slate-100 text-slate-600'}`}>{status}</span>
}

export default function StudentMonitoring() {
  const { user } = useApp()
  const [params, setParams] = useSearchParams()
  const { items: students } = useCollection('/students', fallbackStudents)
  const { items: records, create, update, remove, offline } = useCollection('/tracking', trackingRecords)

  const [query, setQuery] = useState('')
  const [focus, setFocus] = useState(() => params.get('filter') === 'attention' ? 'attention' : 'all')
  const [category, setCategory] = useState('All')
  const [selectedId, setSelectedId] = useState(() => params.get('student') || '')
  const [showRecordModal, setShowRecordModal] = useState(false)
  const [showFollowUpModal, setShowFollowUpModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [followUpRecord, setFollowUpRecord] = useState(null)
  const [form, setForm] = useState(null)
  const [followUpForm, setFollowUpForm] = useState(null)

  const recordsByStudent = useMemo(() => {
    const map = {}
    records.forEach((record) => {
      if (!map[record.studentId]) map[record.studentId] = []
      map[record.studentId].push(record)
    })
    return map
  }, [records])

  const openRecords = useMemo(
    () => records.filter((record) => record.status !== 'Resolved'),
    [records],
  )

  const attentionRecords = useMemo(
    () => openRecords.filter((record) => record.category !== 'Excellence'),
    [openRecords],
  )

  const attentionStudentIds = useMemo(
    () => new Set(attentionRecords.map((record) => record.studentId)),
    [attentionRecords],
  )

  const excellentStudents = useMemo(
    () => students.filter((student) => (student.average || 0) >= 16 || (recordsByStudent[student.id] || []).some((record) => record.category === 'Excellence')),
    [students, recordsByStudent],
  )

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return students.filter((student) => {
      const searchable = `${student.name} ${student.id} ${student.class} ${student.parent || ''}`.toLowerCase()
      const studentRecords = recordsByStudent[student.id] || []
      const hasAttention = studentRecords.some((record) => record.category !== 'Excellence' && record.status !== 'Resolved')
      const hasExcellence = studentRecords.some((record) => record.category === 'Excellence') || (student.average || 0) >= 16
      const matchSearch = !needle || searchable.includes(needle)
      const matchFocus = focus === 'all' || (focus === 'attention' ? hasAttention : hasExcellence)
      const matchCategory = category === 'All' || studentRecords.some((record) => record.category === category)
      return matchSearch && matchFocus && matchCategory
    })
  }, [students, query, focus, category, recordsByStudent])

  const firstMatchId = matches[0]?.id || ''
  useEffect(() => {
    if (!matches.length) {
      setSelectedId('')
      return
    }
    if (!selectedId || !matches.some((student) => student.id === selectedId)) setSelectedId(firstMatchId)
  }, [firstMatchId, matches.length, selectedId])

  useEffect(() => {
    const requested = params.get('student')
    if (requested && students.some((student) => student.id === requested)) setSelectedId(requested)
  }, [params, students])

  const selected = students.find((student) => student.id === selectedId) || null
  const selectedRecords = selected ? (recordsByStudent[selected.id] || []) : []
  const selectedAttention = selectedRecords.filter((record) => record.category !== 'Excellence' && record.status !== 'Resolved')

  const beginCreate = () => {
    const student = selected || students[0]
    if (!student) return
    setEditing(null)
    setForm({
      studentId: student.id,
      student: student.name,
      category: 'Difficulty',
      title: '',
      detail: '',
      severity: 'Medium',
      status: 'Open',
      date: today(),
      owner: user?.name || 'Amira Benali',
      nextStep: '',
      nextDate: '',
      updates: [],
    })
    setShowRecordModal(true)
  }

  const beginEdit = (record) => {
    setEditing(record)
    setForm({ ...record, updates: record.updates || [] })
    setShowRecordModal(true)
  }

  const saveRecord = async (event) => {
    event.preventDefault()
    if (!form?.title?.trim() || !form?.studentId) return
    if (editing) {
      await update(editing.id, form)
    } else {
      await create({ ...form, id: `TRK-${Date.now()}` })
    }
    setShowRecordModal(false)
    setEditing(null)
  }

  const removeRecord = async (record) => {
    if (!window.confirm(`Delete “${record.title}”?`)) return
    await remove(record.id)
  }

  const beginFollowUp = (record) => {
    setFollowUpRecord(record)
    setFollowUpForm({
      date: today(),
      author: user?.name || 'Amira Benali',
      note: '',
      status: record.status,
      nextStep: record.nextStep || '',
      nextDate: record.nextDate || '',
    })
    setShowFollowUpModal(true)
  }

  const saveFollowUp = async (event) => {
    event.preventDefault()
    if (!followUpForm?.note?.trim() || !followUpRecord) return
    const entry = {
      date: followUpForm.date,
      author: followUpForm.author,
      note: followUpForm.note,
    }
    await update(followUpRecord.id, {
      status: followUpForm.status,
      nextStep: followUpForm.nextStep,
      nextDate: followUpForm.nextDate,
      updates: [...(followUpRecord.updates || []), entry],
    })
    setShowFollowUpModal(false)
    setFollowUpRecord(null)
  }

  const markResolved = async (record) => {
    await update(record.id, { status: 'Resolved', nextStep: 'No further action needed.', nextDate: '' })
  }

  const chooseStudent = (id) => {
    setSelectedId(id)
    setParams((current) => {
      const next = new URLSearchParams(current)
      next.set('student', id)
      next.delete('filter')
      return next
    }, { replace: true })
  }

  const setFocusFilter = (value) => {
    setFocus(value)
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value === 'attention') next.set('filter', 'attention')
      else next.delete('filter')
      return next
    }, { replace: true })
  }

  return (
    <>
      <PageHeader
        title="Student Monitoring"
        subtitle={`Search a student by name to see every difficulty, health issue, absence and follow-up.${offline ? ' (offline demo data)' : ''}`}
        actions={[
          <button key="1" className="btn-primary" onClick={beginCreate}><Plus size={16} /> Add record</button>,
        ]}
      />

      {/* Search and focus */}
      <div className="card p-5 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
          <div className="relative flex-1">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-12 h-12 text-base"
              placeholder="Search by student name, ID or class..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
            {query && (
              <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100" onClick={() => setQuery('')}>
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All students', icon: Users },
              { id: 'attention', label: 'Needs attention', icon: AlertTriangle },
              { id: 'excellent', label: 'Excellent students', icon: Sparkles },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFocusFilter(item.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${focus === item.id ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
              >
                <item.icon size={16} /> {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-400 mr-1">Category</span>
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              onClick={() => setCategory(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${category === item.id ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
            >
              <item.icon size={13} /> {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Students needing attention', value: attentionStudentIds.size, icon: AlertTriangle, color: 'bg-rose-50 text-rose-600' },
          { label: 'Health alerts', value: openRecords.filter((record) => record.category === 'Health').length, icon: HeartPulse, color: 'bg-rose-50 text-rose-600' },
          { label: 'Absence alerts', value: openRecords.filter((record) => record.category === 'Absence').length, icon: CalendarX, color: 'bg-sky-50 text-sky-600' },
          { label: 'Excellent students', value: excellentStudents.length, icon: Star, color: 'bg-emerald-50 text-emerald-600' },
        ].map((stat) => (
          <div key={stat.label} className="card p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${stat.color}`}><stat.icon size={20} /></div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Student list */}
        <Card title="Students" subtitle={`${matches.length} result${matches.length === 1 ? '' : 's'}`} className="xl:col-span-4">
          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {matches.length === 0 && (
              <EmptyState icon={UserRound} title="No matching students" description="Try another name or change the filters." />
            )}
            {matches.map((student) => {
              const studentRecords = recordsByStudent[student.id] || []
              const alerts = studentRecords.filter((record) => record.category !== 'Excellence' && record.status !== 'Resolved').length
              const positive = studentRecords.some((record) => record.category === 'Excellence') || (student.average || 0) >= 16
              return (
                <button
                  key={student.id}
                  onClick={() => chooseStudent(student.id)}
                  className={`w-full text-left p-3 rounded-xl border transition ${selectedId === student.id ? 'border-brand-300 bg-brand-50/70 ring-2 ring-brand-100' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'}`}
                >
                  <div className="flex items-center gap-3">
                    <Avatar initials={student.name.split(' ').map((part) => part[0]).join('')} color={student.color} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-slate-800 truncate">{student.name}</p>
                        {positive && <Star size={13} className="text-amber-500 fill-amber-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{student.class} · {student.average ?? '—'}/20 · {student.attendance ?? '—'}%</p>
                    </div>
                    {alerts > 0 ? (
                      <span className="badge bg-rose-50 text-rose-700 ring-1 ring-rose-600/20 shrink-0">{alerts}</span>
                    ) : (
                      <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </Card>

        {/* Student detail */}
        <div className="xl:col-span-8 space-y-6">
          {!selected && (
            <Card>
              <EmptyState icon={Search} title="Search for a student" description="Type a name above, or choose a student from the list." />
            </Card>
          )}

          {selected && (
            <>
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <Avatar initials={selected.name.split(' ').map((part) => part[0]).join('')} color={selected.color} size="lg" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900">{selected.name}</h2>
                      <Badge tone={selected.status}>{selected.status}</Badge>
                      {selectedAttention.length > 0 && <span className="badge bg-rose-50 text-rose-700 ring-1 ring-rose-600/20">{selectedAttention.length} open</span>}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">{selected.id} · {selected.class} · Parent: {selected.parent || '—'}</p>
                  </div>
                  <button className="btn-secondary text-xs" onClick={beginCreate}><Plus size={14} /> Add record</button>
                </div>
                <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-slate-100">
                  {[
                    { label: 'Average', value: `${selected.average ?? '—'}/20`, bar: Math.min(100, (selected.average || 0) * 5), color: 'bg-brand-600' },
                    { label: 'Attendance', value: `${selected.attendance ?? '—'}%`, bar: selected.attendance || 0, color: 'bg-emerald-500' },
                    { label: 'Open alerts', value: selectedAttention.length, bar: selectedAttention.length ? Math.min(100, selectedAttention.length * 25) : 0, color: 'bg-rose-500' },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-lg font-bold text-slate-900">{item.value}</p>
                      <p className="text-[11px] text-slate-500 mb-1.5">{item.label}</p>
                      <ProgressBar value={item.bar} color={item.color} />
                    </div>
                  ))}
                </div>
              </Card>

              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900">Monitoring records</h2>
                <span className="text-xs text-slate-500">{selectedRecords.length} record{selectedRecords.length === 1 ? '' : 's'}</span>
              </div>

              {selectedRecords.length === 0 && (
                <Card>
                  <EmptyState icon={Activity} title="No monitoring records yet" description="Add the first difficulty, health issue, absence or excellence note for this student." />
                </Card>
              )}

              <div className="space-y-4">
                {selectedRecords.map((record) => {
                  const meta = categoryMeta(record.category)
                  const style = CATEGORY_STYLE[record.category] || CATEGORY_STYLE.Difficulty
                  return (
                    <div key={record.id} className={`rounded-2xl border p-5 ${style.card}`}>
                      <div className="flex items-start gap-3">
                        <div className={`p-2.5 rounded-xl shrink-0 ${style.icon}`}><meta.icon size={18} /></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">{record.title}</h3>
                            <StatusPill status={record.status} />
                            <span className={`badge ${SEVERITY_STYLE[record.severity] || 'bg-slate-100 text-slate-600'}`}>{record.severity}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">{record.date} · {record.owner} · {record.category}</p>
                          <p className="text-sm text-slate-600 mt-2 leading-relaxed">{record.detail}</p>

                          {record.nextStep && (
                            <div className="mt-3 p-3 rounded-xl bg-white/70 border border-white">
                              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Next step</p>
                              <p className="text-sm text-slate-700 mt-0.5">{record.nextStep}</p>
                              {record.nextDate && <p className="text-[11px] text-slate-500 mt-1">Follow-up on {record.nextDate}</p>}
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2 mt-3">
                            <button className="btn-secondary text-xs py-1.5" onClick={() => beginFollowUp(record)}><MessageSquare size={14} /> Add follow-up</button>
                            {record.status !== 'Resolved' && (
                              <button className="btn-secondary text-xs py-1.5" onClick={() => markResolved(record)}><CheckCircle2 size={14} /> Mark resolved</button>
                            )}
                            <button className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2" onClick={() => beginEdit(record)}>Edit</button>
                            <button className="text-xs font-semibold text-rose-500 hover:text-rose-700 px-2" onClick={() => removeRecord(record)}>Delete</button>
                          </div>

                          {(record.updates || []).length > 0 && (
                            <div className="mt-4 pt-4 border-t border-white/80">
                              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-3">Follow-up timeline</p>
                              <div className="space-y-3">
                                {record.updates.map((entry, index) => (
                                  <div key={`${record.id}-${index}`} className="flex gap-3">
                                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${style.dot}`} />
                                    <div>
                                      <p className="text-sm text-slate-700">{entry.note}</p>
                                      <p className="text-[11px] text-slate-400 mt-0.5">{entry.date} · {entry.author}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Excellent students */}
      <Card
        title="Excellent students"
        subtitle="High averages and positive monitoring notes"
        className="mt-6"
        action={<button className="text-sm font-semibold text-brand-600 hover:text-brand-700" onClick={() => setFocusFilter('excellent')}>View all <ArrowRight size={14} className="inline" /></button>}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {excellentStudents.slice(0, 8).map((student, index) => (
            <button
              key={student.id}
              onClick={() => chooseStudent(student.id)}
              className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50/40 transition text-left"
            >
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${index < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>{index + 1}</span>
              <Avatar initials={student.name.split(' ').map((part) => part[0]).join('')} color={student.color} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800 truncate">{student.name}</p>
                <p className="text-[11px] text-slate-500">{student.class} · {student.average}/20</p>
              </div>
              <Star size={15} className="text-amber-400 fill-amber-400 shrink-0" />
            </button>
          ))}
        </div>
      </Card>

      {/* Add / edit record */}
      <Modal
        open={showRecordModal}
        onClose={() => { setShowRecordModal(false); setEditing(null) }}
        title={editing ? 'Edit monitoring record' : 'New monitoring record'}
        subtitle={form ? `${form.student} · ${form.studentId}` : ''}
        width="max-w-2xl"
      >
        {form && (
          <form onSubmit={saveRecord} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Student</label>
                <select
                  className="input"
                  value={form.studentId}
                  onChange={(event) => {
                    const student = students.find((item) => item.id === event.target.value)
                    setForm({ ...form, studentId: event.target.value, student: student?.name || '' })
                  }}
                >
                  {students.map((student) => <option key={student.id} value={student.id}>{student.name} — {student.class}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {CATEGORIES.filter((item) => item.id !== 'All').map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Severity</label>
                <select className="input" value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}>
                  {['High', 'Medium', 'Low', 'Positive'].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {['Open', 'Monitoring', 'Resolved', 'Ongoing'].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={form.date || ''} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </div>
              <div>
                <label className="label">Owner</label>
                <input className="input" value={form.owner || ''} onChange={(event) => setForm({ ...form, owner: event.target.value })} placeholder="Staff member responsible" />
              </div>
            </div>
            <div>
              <label className="label">Title</label>
              <input className="input" value={form.title || ''} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Short description of the situation" required />
            </div>
            <div>
              <label className="label">Details</label>
              <textarea className="input min-h-[90px]" value={form.detail || ''} onChange={(event) => setForm({ ...form, detail: event.target.value })} placeholder="What happened? What have you observed?" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Next step</label>
                <input className="input" value={form.nextStep || ''} onChange={(event) => setForm({ ...form, nextStep: event.target.value })} placeholder="Action to take" />
              </div>
              <div>
                <label className="label">Next follow-up</label>
                <input type="date" className="input" value={form.nextDate || ''} onChange={(event) => setForm({ ...form, nextDate: event.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-secondary" onClick={() => { setShowRecordModal(false); setEditing(null) }}>Cancel</button>
              <button type="submit" className="btn-primary">{editing ? 'Save changes' : 'Add record'}</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Follow-up */}
      <Modal
        open={showFollowUpModal}
        onClose={() => { setShowFollowUpModal(false); setFollowUpRecord(null) }}
        title="Add follow-up"
        subtitle={followUpRecord ? `${followUpRecord.student} · ${followUpRecord.title}` : ''}
      >
        {followUpForm && (
          <form onSubmit={saveFollowUp} className="space-y-4">
            <div>
              <label className="label">Follow-up note</label>
              <textarea
                className="input min-h-[100px]"
                value={followUpForm.note}
                onChange={(event) => setFollowUpForm({ ...followUpForm, note: event.target.value })}
                placeholder="What was done? What did the student or family say?"
                required
                autoFocus
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Date</label>
                <input type="date" className="input" value={followUpForm.date} onChange={(event) => setFollowUpForm({ ...followUpForm, date: event.target.value })} />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={followUpForm.status} onChange={(event) => setFollowUpForm({ ...followUpForm, status: event.target.value })}>
                  {['Open', 'Monitoring', 'Resolved', 'Ongoing'].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Next step</label>
                <input className="input" value={followUpForm.nextStep} onChange={(event) => setFollowUpForm({ ...followUpForm, nextStep: event.target.value })} />
              </div>
              <div>
                <label className="label">Next follow-up</label>
                <input type="date" className="input" value={followUpForm.nextDate} onChange={(event) => setFollowUpForm({ ...followUpForm, nextDate: event.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-secondary" onClick={() => { setShowFollowUpModal(false); setFollowUpRecord(null) }}>Cancel</button>
              <button type="submit" className="btn-primary"><MessageSquare size={15} /> Save follow-up</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  )
}
