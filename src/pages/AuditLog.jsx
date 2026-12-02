import { useEffect, useState } from 'react'
import { Search, Shield, Download, Activity } from 'lucide-react'
import { PageHeader, Card, Badge } from '../components/ui'
import { api } from '../lib/api'
import { downloadCSV } from '../lib/export'

export default function AuditLog() {
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  useEffect(() => { api('/audit-logs').then(setItems).catch(() => {}) }, [])
  const visible = items.filter((l) => `${l.action} ${l.user} ${l.entity} ${l.role}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <>
      <PageHeader
        title="Audit Log"
        subtitle="Track all changes made in the platform."
        actions={[<button key="1" className="btn-secondary" onClick={() => downloadCSV('audit-log.csv', visible, [
          { label: 'Time', value: 'time' }, { label: 'User', value: 'user' }, { label: 'Role', value: 'role' },
          { label: 'Action', value: 'action' }, { label: 'Entity', value: 'entity' }, { label: 'IP', value: 'ip' },
        ])}><Download size={16} /> Export CSV</button>]}
      />

      <Card title="Activity log" subtitle={`${visible.length} recorded actions`}>
        <div className="relative mb-5 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search logs..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="border-b border-slate-200"><tr>
              {['Time', 'User', 'Role', 'Action', 'Entity', 'IP'].map((h) => <th key={h} className="table-th">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="table-td text-xs whitespace-nowrap">{new Date(l.time).toLocaleString('en-US')}</td>
                  <td className="table-td font-semibold text-slate-800">{l.user}</td>
                  <td className="table-td"><Badge tone={l.role === 'admin' ? 'Primary' : l.role === 'teacher' ? 'Active' : undefined}>{l.role}</Badge></td>
                  <td className="table-td"><span className="flex items-center gap-2"><Activity size={14} className="text-slate-400" /> {l.action}</span></td>
                  <td className="table-td text-xs text-slate-500">{l.entity || '—'}</td>
                  <td className="table-td text-xs text-slate-400">{l.ip || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && <p className="text-sm text-slate-500 text-center py-10">No log entries found.</p>}
      </Card>
    </>
  )
}
