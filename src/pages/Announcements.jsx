import { useEffect, useState } from 'react'
import { Plus, Pin, Megaphone, CalendarDays, Search, Trash2 } from 'lucide-react'
import { announcements, events as fallbackEvents } from '../data/mockData'
import { PageHeader, Card, Badge, EmptyState } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useCollection } from '../lib/useCollection'
import { api } from '../lib/api'
import Modal from '../components/Modal'

const categoryTone = { Event: 'Primary', Academic: 'Secondary', Holiday: 'Pending', News: undefined }
const announcementEmpty = { title: '', category: 'News', date: new Date().toISOString().slice(0, 10), excerpt: '', pinned: false, author: 'Administration' }
const prefKeys = [
  ['Announcements', 'enrollment'],
  ['Grade updates', 'grades'],
  ['Attendance alerts', 'attendance'],
  ['Fee reminders', 'payments'],
]

export default function Announcements() {
  const { role } = useApp()
  const canPost = role === 'admin'
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('All')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(announcementEmpty)
  const [prefs, setPrefs] = useState({ enrollment: true, grades: true, attendance: true, payments: true })
  const { items, create, remove } = useCollection('/announcements', announcements)
  const { items: events } = useCollection('/events', fallbackEvents)

  useEffect(() => {
    api('/settings').then((data) => {
      if (data?.notificationPrefs) setPrefs(data.notificationPrefs)
    }).catch(() => {})
  }, [])

  const togglePref = async (key) => {
    const next = { ...prefs, [key]: !prefs[key] }
    setPrefs(next)
    await api('/settings/preferences', { method: 'PUT', body: next }).catch(() => {})
  }

  const submit = async (e) => {
    e.preventDefault()
    await create({ ...form, id: `ANN-${Date.now()}` })
    setForm(announcementEmpty)
    setOpen(false)
    setActive('All')
  }

  const filtered = items.filter((a) =>
    (active === 'All' || a.category === active) &&
    `${a.title} ${a.excerpt}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <PageHeader
        title="Announcements"
        subtitle="School news, events and important updates."
        actions={canPost ? [<button key="1" className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> New announcement</button>] : undefined}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" placeholder="Search announcements..." value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <div className="flex gap-1">
                {['All', 'Event', 'Academic', 'Holiday', 'News'].map((c) => (
                  <button key={c} onClick={() => setActive(c)} className={`px-3 py-2 rounded-lg text-xs font-bold transition ${active === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{c}</button>
                ))}
              </div>
            </div>
          </Card>

          {filtered.length === 0 ? (
            <Card><EmptyState icon={Megaphone} title="No announcements found" description="Try a different search or category." /></Card>
          ) : filtered.map((a) => (
            <div key={a.id} className="card p-5 hover:shadow-lg transition-shadow">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0"><Megaphone size={20} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    {a.pinned && <Pin size={13} className="text-amber-500 fill-amber-500" />}
                    <Badge tone={categoryTone[a.category]}>{a.category}</Badge>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1"><CalendarDays size={12} /> {new Date(a.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <h3 className="font-bold text-slate-900">{a.title}</h3>
                  <p className="text-sm text-slate-600 mt-1.5">{a.excerpt}</p>
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-slate-400">Posted by {a.author}</p>
                    {canPost && <button onClick={() => remove(a.id)} className="text-slate-300 hover:text-rose-600" title="Delete announcement"><Trash2 size={15} /></button>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <Card title="Upcoming events" subtitle="On the school calendar">
            <div className="space-y-4">
              {events.slice(0, 4).map((e) => (
                <div key={e.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex flex-col items-center justify-center shrink-0">
                    <span className="text-sm font-extrabold text-slate-800 leading-none">{e.date?.slice(8)}</span>
                    <span className="text-[9px] font-bold text-slate-400 mt-0.5">{e.date ? new Date(e.date).toLocaleString('en-US', { month: 'short' }).toUpperCase() : '—'}</span>
                  </div>
                  <div><p className="text-sm font-semibold text-slate-800">{e.title}</p><p className="text-[11px] text-slate-500 mt-0.5">{e.time || 'All day'}</p></div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Notification settings" subtitle="Choose what you hear about">
            <div className="space-y-3">
              {prefKeys.map(([label, key]) => (
                <label key={key} className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm text-slate-600">{label}</span>
                  <input type="checkbox" checked={!!prefs[key]} onChange={() => togglePref(key)} className="w-9 h-5 appearance-none bg-slate-200 rounded-full checked:bg-brand-600 relative cursor-pointer transition-colors before:content-[''] before:absolute before:top-0.5 before:left-0.5 before:w-4 before:h-4 before:bg-white before:rounded-full before:transition-transform checked:before:translate-x-4" />
                </label>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={open} title="New announcement" subtitle="Publish news to the school community" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Title *</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Category</label><select className="input cursor-pointer" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{['News', 'Event', 'Academic', 'Holiday'].map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="label">Date</label><input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          </div>
          <div><label className="label">Message *</label><textarea rows="4" className="input resize-none" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} required /></div>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} /> Pin to top</label>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary flex-1">Publish</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
