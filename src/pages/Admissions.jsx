import { useState } from 'react'
import { UserPlus, Check, X, Clock, FileText, Mail, Phone, Filter, Pencil, FolderOpen } from 'lucide-react'
import { PageHeader, Card, Badge, Avatar } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import { api } from '../lib/api'

const stages = ['New', 'Documents', 'Interview', 'Accepted', 'Rejected']

const tone = { New: 'Primary', Documents: 'Pending', Interview: 'Secondary', Accepted: 'Active', Rejected: 'Overdue' }

export default function Admissions() {
  const { items, create, update } = useCollection('/applications', [])
  const [filter, setFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [noteFor, setNoteFor] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [form, setForm] = useState({ name: '', email: '', program: 'Grade 10', parent: '', phone: '' })

  const visible = items.filter((a) => filter === 'All' || a.status === filter)

  const accept = async (app) => {
    if (app.status === 'Accepted') return
    await update(app.id, { status: 'Accepted', acceptedAt: new Date().toISOString().slice(0, 10) })
    await api('/students', { method: 'POST', body: {
      id: `STU-${Date.now()}`,
      name: app.name,
      class: `${app.program} – A`,
      level: app.program.includes('Grade 1') || app.program.includes('Grade 2') || app.program.includes('Grade 3') ? 'Primary' : 'Middle',
      attendance: 100, average: 0, status: 'Active', parent: app.parent,
      email: app.email, phone: app.phone, joined: new Date().toISOString().slice(0, 10), color: 'bg-brand-500',
    } }).catch(() => {})
    await api('/notifications', { method: 'POST', body: {
      id: `NOT-${Date.now()}`, type: 'academic', title: 'New student enrolled',
      body: `${app.name} was admitted to ${app.program}.`, read: false,
      createdAt: new Date().toISOString().slice(0, 10),
    } }).catch(() => {})
  }

  const saveNote = async () => {
    if (!noteFor) return
    await update(noteFor.id, { notes: noteText, status: noteFor.status === 'New' ? 'Documents' : noteFor.status })
    setNoteFor(null)
    setNoteText('')
  }

  const submit = async (e) => {
    e.preventDefault()
    await create({ ...form, status: 'New', submitted: new Date().toISOString().slice(0, 10), notes: '' })
    setForm({ name: '', email: '', program: 'Grade 10', parent: '', phone: '' })
    setShowModal(false)
  }

  return (
    <>
      <PageHeader
        title="Admissions"
        subtitle="Manage applications from first enquiry to enrollment."
        actions={[<button key="1" className="btn-primary" onClick={() => setShowModal(true)}><UserPlus size={16} /> New application</button>]}
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {stages.map((s) => (
          <button key={s} onClick={() => setFilter(filter === s ? 'All' : s)} className={`card p-4 text-left transition ${filter === s ? 'ring-2 ring-brand-500' : 'hover:shadow-lg'}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{s}</span>
              <Badge tone={tone[s]}>{items.filter((a) => a.status === s).length}</Badge>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-2">{items.filter((a) => a.status === s).length}</p>
          </button>
        ))}
      </div>

      <Card title="Application pipeline" subtitle={`${visible.length} applications`}>
        <div className="flex items-center gap-2 mb-5">
          <Filter size={15} className="text-slate-400" />
          <div className="flex flex-wrap gap-1.5">
            {['All', ...stages].map((s) => (
              <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${filter === s ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {visible.length === 0 && <p className="text-sm text-slate-500 py-8 text-center">No applications in this stage.</p>}
          {visible.map((a) => (
            <div key={a.id} className="p-4 rounded-xl border border-slate-200 hover:border-brand-200 transition">
              <div className="flex flex-wrap items-start gap-4">
                <Avatar initials={a.name.split(' ').map((n) => n[0]).join('')} color="bg-brand-100 text-brand-700" />
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-slate-900">{a.name}</h3>
                    <Badge tone={tone[a.status]}>{a.status}</Badge>
                    <span className="text-[11px] text-slate-400">{a.id}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Applying for <span className="font-semibold">{a.program}</span> · Submitted {a.submitted}</p>
                  <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><Mail size={13} /> {a.email}</span>
                    <span className="flex items-center gap-1.5"><Phone size={13} /> {a.phone}</span>
                  </div>
                  {a.notes && <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5"><FileText size={13} className="mt-0.5 shrink-0" /> {a.notes}</p>}
                </div>
                <div className="flex gap-2 items-center">
                  <button onClick={() => { setNoteFor(a); setNoteText(a.notes || '') }} title="Edit notes" className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center"><Pencil size={15} /></button>
                  {a.status !== 'Accepted' && a.status !== 'Rejected' && (
                    <>
                      <button onClick={() => accept(a)} title="Accept and enroll" className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center"><Check size={17} /></button>
                      <button onClick={() => update(a.id, { status: 'Rejected' })} title="Reject" className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center"><X size={17} /></button>
                    </>
                  )}
                  {a.status === 'New' && <button onClick={() => update(a.id, { status: 'Documents' })} title="Move to documents" className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 flex items-center justify-center"><FolderOpen size={16} /></button>}
                  {['New', 'Documents'].includes(a.status) && <button onClick={() => update(a.id, { status: 'Interview' })} title="Move to interview" className="w-9 h-9 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 flex items-center justify-center"><Clock size={16} /></button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {noteFor && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 fade-in" onClick={() => setNoteFor(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900">Application notes</h2>
            <p className="text-sm text-slate-500">{noteFor.name} · {noteFor.id}</p>
            <textarea rows="5" className="input resize-none" placeholder="Add interview feedback, missing documents, or follow-up notes..." value={noteText} onChange={(e) => setNoteText(e.target.value)} />
            <div className="flex gap-2 pt-2">
              <button className="btn-secondary flex-1" onClick={() => setNoteFor(null)}>Cancel</button>
              <button className="btn-primary flex-1" onClick={saveNote}>Save notes</button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 fade-in" onClick={() => setShowModal(false)}>
          <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900">New application</h2>
            {[
              ['Full name', 'name', 'e.g. Sara Bennani'],
              ['Email', 'email', 'sara@example.ma'],
              ['Parent / Guardian', 'parent', 'Parent name'],
              ['Phone', 'phone', '+212 ...'],
            ].map(([label, key, placeholder]) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} required={key === 'name' || key === 'email'} />
              </div>
            ))}
            <div>
              <label className="label">Program</label>
              <select className="input cursor-pointer" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}>
                {['Grade 1', 'Grade 3', 'Grade 6', 'Grade 8', 'Grade 10', 'Grade 12'].map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn-primary flex-1">Submit application</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
