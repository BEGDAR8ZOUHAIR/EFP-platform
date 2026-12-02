import { useState } from 'react'
import { Search, Plus, Send, Paperclip, MoreHorizontal, Archive } from 'lucide-react'
import { messages } from '../data/mockData'
import { PageHeader, Card, Avatar } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import Modal from '../components/Modal'

const emptyMessage = { to: '', subject: '', body: '' }

export default function Messages() {
  const { items: conversations, create, remove } = useCollection('/messages', messages)
  const [selected, setSelected] = useState(0)
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState({})
  const [query, setQuery] = useState('')
  const [composeOpen, setComposeOpen] = useState(false)
  const [compose, setCompose] = useState(emptyMessage)

  const safeIndex = conversations.length ? Math.min(selected, conversations.length - 1) : 0
  const active = conversations[safeIndex]
  const filtered = conversations.filter((m) => `${m.from} ${m.subject}`.toLowerCase().includes(query.toLowerCase()))

  const handleSend = async () => {
    if (!draft.trim() || !active) return
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    setSent((prev) => ({ ...prev, [active.id]: [...(prev[active.id] || []), { text: draft, time }] }))
    await create({
      from: 'You', role: 'Admin', subject: active.subject || 'Reply',
      preview: draft, time, unread: false, color: 'bg-brand-600',
    })
    setDraft('')
  }

  const sendNew = async (e) => {
    e.preventDefault()
    const time = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    const created = await create({
      from: compose.to, role: 'New', subject: compose.subject,
      preview: compose.body, body: compose.body, time, unread: false, color: 'bg-violet-500',
    })
    setSent((prev) => ({ ...prev, [created.id]: [] }))
    setSelected(0)
    setCompose(emptyMessage)
    setComposeOpen(false)
    setQuery('')
  }

  return (
    <>
      <PageHeader
        title="Messages"
        subtitle="Communicate with teachers, parents and school staff."
        actions={[<button key="1" className="btn-primary" onClick={() => setComposeOpen(true)}><Plus size={16} /> New message</button>]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)] min-h-[560px]">
        <Card className="overflow-hidden flex flex-col p-0">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input pl-9" placeholder="Search messages..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filtered.map((m) => {
              const index = conversations.findIndex((c) => c.id === m.id)
              return (
                <button
                  key={m.id}
                  onClick={() => setSelected(index)}
                  className={`w-full text-left p-4 flex gap-3 transition ${safeIndex === index ? 'bg-brand-50/70 border-l-2 border-brand-600' : 'hover:bg-slate-50 border-l-2 border-transparent'}`}
                >
                  <Avatar initials={m.from.split(' ').map((n) => n[0]).join('')} color={m.color} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800 truncate">{m.from}</p>
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{m.time}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-600 truncate mt-0.5">{m.subject}</p>
                    <p className="text-[11px] text-slate-400 truncate mt-1">{m.preview}</p>
                  </div>
                  {m.unread && <span className="w-2 h-2 bg-brand-600 rounded-full mt-1.5 shrink-0" />}
                </button>
              )
            })}
          </div>
        </Card>

        {active ? (
          <Card className="lg:col-span-2 overflow-hidden flex flex-col p-0">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar initials={active.from.split(' ').map((n) => n[0]).join('')} color={active.color} />
                <div>
                  <p className="font-bold text-slate-800 text-sm">{active.from}</p>
                  <p className="text-xs text-slate-500">{active.subject}</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { remove(active.id); setSelected(0) }} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400" title="Archive conversation"><Archive size={17} /></button>
                <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-400" title="More options"><MoreHorizontal size={18} /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50 space-y-4">
              <div className="flex gap-3">
                <Avatar initials={active.from.split(' ').map((n) => n[0]).join('')} color={active.color} size="sm" />
                <div className="max-w-[75%]">
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-4">
                    <p className="text-sm font-semibold text-slate-800 mb-2">{active.subject}</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{active.body || active.preview}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5">{active.time}</p>
                </div>
              </div>

              {(sent[active.id] || []).map((msg, i) => (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[75%]">
                    <div className="bg-brand-600 text-white rounded-2xl rounded-tr-sm p-3.5">
                      <p className="text-sm leading-relaxed">{msg.text}</p>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5 text-right">{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-100">
              <div className="flex items-end gap-2">
                <button className="p-2.5 rounded-xl text-slate-400 hover:bg-slate-100" title="Attach file"><Paperclip size={18} /></button>
                <textarea
                  rows="2"
                  className="input resize-none flex-1"
                  placeholder="Write a reply..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                />
                <button className="btn-primary px-4" onClick={handleSend}><Send size={16} /> Send</button>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Press Enter to send · Shift + Enter for new line</p>
            </div>
          </Card>
        ) : (
          <Card className="lg:col-span-2"><p className="text-sm text-slate-500 py-16 text-center">No conversations yet. Start a new message.</p></Card>
        )}
      </div>

      <Modal open={composeOpen} title="New message" subtitle="Send a message to a teacher, parent or student" onClose={() => setComposeOpen(false)}>
        <form onSubmit={sendNew} className="space-y-4">
          <div><label className="label">Recipient *</label><input className="input" value={compose.to} onChange={(e) => setCompose({ ...compose, to: e.target.value })} placeholder="e.g. Karim Haddad" required /></div>
          <div><label className="label">Subject *</label><input className="input" value={compose.subject} onChange={(e) => setCompose({ ...compose, subject: e.target.value })} placeholder="Meeting request" required /></div>
          <div><label className="label">Message *</label><textarea rows="5" className="input resize-none" value={compose.body} onChange={(e) => setCompose({ ...compose, body: e.target.value })} required /></div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setComposeOpen(false)}>Cancel</button>
            <button className="btn-primary flex-1"><Send size={16} /> Send message</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
