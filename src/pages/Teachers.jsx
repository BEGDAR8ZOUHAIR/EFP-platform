import { useState } from 'react'
import { Search, Plus, MoreHorizontal, Mail, Download } from 'lucide-react'
import { teachers } from '../data/mockData'
import { PageHeader, Card, Badge, Avatar, Table, EmptyState } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import { downloadCSV } from '../lib/export'
import Modal from '../components/Modal'

const empty = { name: '', subject: '', email: '', phone: '', experience: '', status: 'Active' }

export default function Teachers() {
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState('All subjects')
  const [status, setStatus] = useState('All statuses')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const { items, create, update } = useCollection('/teachers', teachers)

  const subjects = ['All subjects', ...new Set(items.map((t) => t.subject))]
  const filtered = items.filter((t) => {
    const matchQuery = `${t.name} ${t.subject} ${t.email}`.toLowerCase().includes(query.toLowerCase())
    const matchSubject = subject === 'All subjects' || t.subject === subject
    const matchStatus = status === 'All statuses' || t.status === status
    return matchQuery && matchSubject && matchStatus
  })

  const submit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      classes: form.classes || 0,
      students: form.students || 0,
      color: 'bg-brand-500',
      initials: form.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    }
    if (editing) await update(editing, payload)
    else await create({ id: `EMP-${Math.floor(100 + items.length + 1)}`, ...payload })
    setForm(empty)
    setEditing(null)
    setOpen(false)
  }

  const edit = (t) => {
    setEditing(t.id)
    setForm({ name: t.name, subject: t.subject, email: t.email, phone: t.phone || '', experience: t.experience || '', status: t.status })
    setOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Teachers"
        subtitle="Manage faculty members, assignments and workloads."
        actions={[
          <button key="1" className="btn-secondary" onClick={() => downloadCSV('teachers.csv', filtered, [
            { label: 'ID', value: 'id' }, { label: 'Name', value: 'name' }, { label: 'Subject', value: 'subject' },
            { label: 'Email', value: 'email' }, { label: 'Classes', value: 'classes' }, { label: 'Students', value: 'students' },
            { label: 'Experience', value: 'experience' }, { label: 'Status', value: 'status' },
          ])}><Download size={16} /> Export</button>,
          <button key="2" className="btn-primary" onClick={() => { setEditing(null); setForm(empty); setOpen(true) }}><Plus size={16} /> Add teacher</button>,
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total faculty', value: items.length, sub: 'On staff this year', color: 'bg-brand-50 text-brand-600' },
          { label: 'Active', value: items.filter((t) => t.status === 'Active').length, sub: 'Currently teaching', color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Subjects offered', value: subjects.length - 1, sub: 'Across all levels', color: 'bg-violet-50 text-violet-600' },
          { label: 'On leave', value: items.filter((t) => t.status === 'On leave').length, sub: 'Temporary absence', color: 'bg-amber-50 text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
              <span className="text-lg font-bold">{s.value.toString().charAt(0)}</span>
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      <Card title="Faculty directory" subtitle="All teaching staff for the current year">
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search teachers or subjects..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="input w-auto cursor-pointer" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="input w-auto cursor-pointer" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All statuses</option><option>Active</option><option>On leave</option>
          </select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={Search} title="No teachers found" description="Try a different search term." />
        ) : (
          <Table headers={['Teacher', 'Subject', 'Classes', 'Students', 'Experience', 'Status', '']}>
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/70 transition">
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <Avatar initials={t.initials || t.name.split(' ').map((n) => n[0]).join('')} color={t.color} />
                    <div>
                      <p className="font-semibold text-slate-800">{t.name}</p>
                      <p className="text-xs text-slate-400">{t.email}</p>
                    </div>
                  </div>
                </td>
                <td className="table-td"><span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">{t.subject}</span></td>
                <td className="table-td font-semibold">{t.classes}</td>
                <td className="table-td">{t.students}</td>
                <td className="table-td text-xs">{t.experience}</td>
                <td className="table-td"><Badge tone={t.status}>{t.status}</Badge></td>
                <td className="table-td">
                  <div className="flex gap-1">
                    <a href={`mailto:${t.email}`} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Send email"><Mail size={16} /></a>
                    <button onClick={() => edit(t)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Edit teacher"><MoreHorizontal size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={open} title={editing ? 'Edit teacher' : 'Add teacher'} subtitle="Faculty details and teaching assignment" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Full name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Subject *</label><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></div>
            <div><label className="label">Experience</label><input className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 8 years" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Email *</label><input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div><label className="label">Status</label><select className="input cursor-pointer" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Active</option><option>On leave</option></select></div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary flex-1">{editing ? 'Save changes' : 'Add teacher'}</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
