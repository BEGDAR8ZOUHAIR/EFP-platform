import { useState } from 'react'
import { CalendarDays, Plus, MapPin, Clock } from 'lucide-react'
import { PageHeader, Card, Badge } from '../components/ui'
import Modal from '../components/Modal'
import { useCollection } from '../lib/useCollection'
import { events as fallbackEvents } from '../data/mockData'

const tone = { Meeting: 'Primary', Holiday: 'Pending', Exam: 'Secondary', Event: 'Active' }
const empty = { title: '', date: '', time: '09:00', type: 'Meeting', location: '', description: '' }

export default function CalendarPage() {
  const { items, create, remove } = useCollection('/events', fallbackEvents)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [month, setMonth] = useState('2026-03')

  const visible = items.filter((e) => e.date?.startsWith(month))

  const submit = async (e) => {
    e.preventDefault()
    await create(form)
    setForm(empty)
    setOpen(false)
  }

  return (
    <>
      <PageHeader
        title="School Calendar"
        subtitle="Events, holidays, exams and meetings."
        actions={[<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Add event</button>]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Upcoming events" subtitle={`${visible.length} events in ${month}`} className="xl:col-span-2">
          <div className="flex items-center gap-3 mb-5">
            <CalendarDays size={18} className="text-slate-400" />
            <input type="month" className="input w-auto" value={month} onChange={(e) => setMonth(e.target.value)} />
          </div>
          <div className="space-y-3">
            {visible.length === 0 && <p className="text-sm text-slate-500 text-center py-10">No events this month.</p>}
            {visible.map((e) => (
              <div key={e.id} className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 hover:border-brand-200 transition">
                <div className="w-14 h-14 rounded-xl bg-brand-50 text-brand-700 flex flex-col items-center justify-center shrink-0">
                  <span className="text-lg font-extrabold leading-none">{e.date.slice(8)}</span>
                  <span className="text-[10px] font-bold uppercase">{new Date(e.date).toLocaleString('en-US', { month: 'short' })}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><h3 className="font-bold text-slate-900">{e.title}</h3><Badge tone={tone[e.type]}>{e.type}</Badge></div>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap gap-3">
                    <span className="flex items-center gap-1"><Clock size={12} /> {e.time}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {e.location}</span>
                  </p>
                  {e.description && <p className="text-xs text-slate-600 mt-2">{e.description}</p>}
                </div>
                <button onClick={() => remove(e.id)} className="text-xs font-bold text-slate-400 hover:text-rose-600">Delete</button>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Calendar at a glance" subtitle="This academic year">
          <div className="space-y-4">
            {[
              ['Events', items.filter((e) => e.type === 'Event').length, 'bg-brand-50 text-brand-600'],
              ['Exams', items.filter((e) => e.type === 'Exam').length, 'bg-violet-50 text-violet-600'],
              ['Meetings', items.filter((e) => e.type === 'Meeting').length, 'bg-emerald-50 text-emerald-600'],
              ['Holidays', items.filter((e) => e.type === 'Holiday').length, 'bg-amber-50 text-amber-600'],
            ].map(([label, value, color]) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${color}`}>{value}</div>
                <span className="text-sm text-slate-600">{label}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={open} title="Add calendar event" subtitle="Schedule a new school event" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Date</label><input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
            <div><label className="label">Time</label><input className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Type</label><select className="input cursor-pointer" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{['Meeting', 'Holiday', 'Exam', 'Event'].map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label className="label">Location</label><input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          </div>
          <div><label className="label">Description</label><textarea rows="3" className="input resize-none" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex gap-2 pt-2"><button type="button" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary flex-1">Add event</button></div>
        </form>
      </Modal>
    </>
  )
}
