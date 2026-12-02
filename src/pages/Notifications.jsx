import { useEffect, useState } from 'react'
import { Bell, Check, CheckCheck, CalendarCheck, MessageSquare, Wallet, GraduationCap } from 'lucide-react'
import { PageHeader, Card, Badge } from '../components/ui'
import { api } from '../lib/api'

const icons = { attendance: CalendarCheck, message: MessageSquare, payment: Wallet, academic: GraduationCap }

export default function Notifications() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('All')

  const load = () => api('/notifications').then(setItems).catch(() => {})
  useEffect(() => { load() }, [])

  const markRead = async (id) => {
    setItems((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n))
    await api(`/notifications/${id}`, { method: 'PUT', body: { read: true } }).catch(() => {})
  }

  const markAll = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    await api('/notifications/read-all', { method: 'POST' }).catch(() => {})
  }

  const visible = items.filter((n) => filter === 'All' || (filter === 'Unread' && !n.read) || n.type === filter.toLowerCase())

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={`${items.filter((n) => !n.read).length} unread alerts`}
        actions={[<button key="1" className="btn-secondary" onClick={markAll}><CheckCheck size={16} /> Mark all as read</button>]}
      />

      <Card title="All notifications" subtitle="Stay up to date with school activity">
        <div className="flex flex-wrap gap-2 mb-5">
          {['All', 'Unread', 'attendance', 'message', 'payment', 'academic'].map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${filter === f ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{f}</button>
          ))}
        </div>
        <div className="space-y-3">
          {visible.length === 0 && <p className="text-sm text-slate-500 text-center py-10">No notifications here.</p>}
          {visible.map((n) => {
            const Icon = icons[n.type] || Bell
            return (
              <div key={n.id} className={`flex items-start gap-4 p-4 rounded-xl border transition ${n.read ? 'border-slate-200 bg-white' : 'border-brand-200 bg-brand-50/40'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${n.read ? 'bg-slate-100 text-slate-500' : 'bg-brand-100 text-brand-700'}`}><Icon size={19} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-slate-800 text-sm">{n.title}</p>
                    {!n.read && <Badge tone="Primary">New</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{n.body}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5">{new Date(n.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                </div>
                {!n.read && <button onClick={() => markRead(n.id)} className="p-2 rounded-lg text-brand-600 hover:bg-brand-100" title="Mark as read"><Check size={17} /></button>}
              </div>
            )
          })}
        </div>
      </Card>
    </>
  )
}
