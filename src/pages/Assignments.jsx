import { useState } from 'react'
import { ClipboardList, Plus, Clock, CheckCircle2, FileText, Users, X, Check, Pencil } from 'lucide-react'
import { PageHeader, Card, Badge } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import { useApp } from '../context/AppContext'

const emptyForm = { title: '', subject: 'Mathematics', class: 'Grade 10 – A', teacher: 'Karim Haddad', due: '', points: 20, description: '' }

export default function Assignments() {
  const { role } = useApp()
  const canManage = role === 'admin' || role === 'teacher'
  const { items, create, update, remove } = useCollection('/assignments', [])
  const [filter, setFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [note, setNote] = useState('')
  const visible = items.filter((a) => filter === 'All' || a.status === filter)

  const submit = async (e) => {
    e.preventDefault()
    if (editing) {
      await update(editing.id, form)
    } else {
      await create({ ...form, status: 'Open', submissions: 0 })
    }
    setForm(emptyForm)
    setEditing(null)
    setShowModal(false)
  }

  const edit = (a) => {
    setForm({ ...a })
    setEditing(a)
    setDetail(null)
    setShowModal(true)
  }

  const submitWork = async (a) => {
    await update(a.id, { submissions: Number(a.submissions || 0) + 1, mySubmission: { submittedAt: new Date().toISOString(), note } })
    setNote('')
    setDetail(null)
  }

  return (
    <>
      <PageHeader
        title="Assignments"
        subtitle="Create homework, track submissions and deadlines."
        actions={canManage ? [<button key="1" className="btn-primary" onClick={() => { setForm(emptyForm); setEditing(null); setShowModal(true) }}><Plus size={16} /> New assignment</button>] : []}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total assignments', value: items.length, icon: ClipboardList, color: 'bg-brand-50 text-brand-600' },
          { label: 'Open', value: items.filter((a) => a.status === 'Open').length, icon: Clock, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Closed', value: items.filter((a) => a.status === 'Closed').length, icon: CheckCircle2, color: 'bg-slate-100 text-slate-600' },
          { label: 'Submissions', value: items.reduce((n, a) => n + Number(a.submissions || 0), 0), icon: FileText, color: 'bg-violet-50 text-violet-600' },
        ].map((s) => (
          <div key={s.label} className="card p-5 flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.color}`}><s.icon size={20} /></div>
            <div><p className="text-xl font-bold text-slate-900">{s.value}</p><p className="text-xs text-slate-500">{s.label}</p></div>
          </div>
        ))}
      </div>

      <Card title="All assignments" subtitle="Homework across all classes">
        <div className="flex gap-2 mb-5">
          {['All', 'Open', 'Closed'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${filter === f ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{f}</button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.length === 0 && <p className="text-sm text-slate-500 col-span-full text-center py-8">No assignments found.</p>}
          {visible.map((a) => (
            <div key={a.id} className="p-5 rounded-2xl border border-slate-200 hover:border-brand-200 hover:shadow-lg transition">
              <div className="flex items-start justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-[11px] font-bold">{a.subject}</span>
                <Badge tone={a.status === 'Open' ? 'Active' : 'Pending'}>{a.status}</Badge>
              </div>
              <h3 className="font-bold text-slate-900 mt-3 leading-snug">{a.title}</h3>
              <p className="text-xs text-slate-500 mt-2 line-clamp-2">{a.description}</p>
              <div className="space-y-1.5 mt-4 text-xs text-slate-500">
                <p className="flex items-center gap-1.5"><Users size={13} /> {a.class}</p>
                <p className="flex items-center gap-1.5"><Clock size={13} /> Due {a.due}</p>
              </div>
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-600">{a.submissions} submissions · {a.points} pts</span>
                <button onClick={() => { setDetail(a); setNote('') }} className="text-xs font-bold text-brand-600 hover:text-brand-700">View details →</button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {detail && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 fade-in" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-brand-600 uppercase">{detail.subject}</span>
                <h2 className="text-lg font-bold text-slate-900">{detail.title}</h2>
              </div>
              <button onClick={() => setDetail(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X size={18} /></button>
            </div>
            <p className="text-sm text-slate-600">{detail.description || 'No description provided.'}</p>
            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 text-sm">
              <p><span className="text-slate-400 block text-xs">Class</span> {detail.class}</p>
              <p><span className="text-slate-400 block text-xs">Due</span> {detail.due}</p>
              <p><span className="text-slate-400 block text-xs">Points</span> {detail.points}</p>
              <p><span className="text-slate-400 block text-xs">Teacher</span> {detail.teacher}</p>
              <p><span className="text-slate-400 block text-xs">Status</span> {detail.status}</p>
              <p><span className="text-slate-400 block text-xs">Submissions</span> {detail.submissions}</p>
            </div>
            {detail.mySubmission && (
              <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5"><Check size={14} /> You submitted this on {new Date(detail.mySubmission.submittedAt).toLocaleString()}</p>
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              {!canManage && detail.status === 'Open' && (
                <>
                  <input className="input flex-1 min-w-[180px]" placeholder="Add a note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
                  <button onClick={() => submitWork(detail)} className="btn-primary"><Check size={16} /> Submit work</button>
                </>
              )}
              {canManage && (
                <>
                  <button onClick={() => { update(detail.id, { status: detail.status === 'Open' ? 'Closed' : 'Open' }); setDetail(null) }} className="btn-secondary">
                    {detail.status === 'Open' ? 'Close assignment' : 'Reopen assignment'}
                  </button>
                  <button onClick={() => edit(detail)} className="btn-secondary"><Pencil size={15} /> Edit</button>
                  <button onClick={() => { remove(detail.id); setDetail(null) }} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100">Delete</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 fade-in" onClick={() => setShowModal(false)}>
          <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900">{editing ? 'Edit assignment' : 'New assignment'}</h2>
            <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Algebra problem set" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Subject</label><input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
              <div><label className="label">Class</label><input className="input" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} /></div>
              <div><label className="label">Due date</label><input type="date" className="input" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} /></div>
              <div><label className="label">Points</label><input type="number" className="input" value={form.points} onChange={(e) => setForm({ ...form, points: Number(e.target.value) })} /></div>
            </div>
            <div><label className="label">Description</label><textarea rows="3" className="input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="flex gap-2 pt-2">
              <button type="button" className="btn-secondary flex-1" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn-primary flex-1">{editing ? 'Save changes' : 'Create assignment'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
