import { useState } from 'react'
import { Users, Plus, Trash2, Shield } from 'lucide-react'
import { PageHeader, Card, Badge, Avatar } from '../components/ui'
import Modal from '../components/Modal'
import { useCollection } from '../lib/useCollection'

const colors = { admin: 'bg-brand-600', teacher: 'bg-emerald-600', student: 'bg-amber-500', parent: 'bg-rose-500' }
const empty = { name: '', email: '', password: '', role: 'parent' }

export default function UsersPage() {
  const { items, create, update, remove } = useCollection('/users', [])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (editing) await update(editing, { name: form.name, email: form.email, role: form.role })
    else await create(form)
    setForm(empty)
    setEditing(null)
    setOpen(false)
  }

  const edit = (u) => {
    setEditing(u.id)
    setForm({ name: u.name, email: u.email, password: '', role: u.role })
    setOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Users & Access"
        subtitle="Manage accounts and role permissions."
        actions={[<button className="btn-primary" onClick={() => { setEditing(null); setForm(empty); setOpen(true) }}><Plus size={16} /> Add user</button>]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        {['admin', 'teacher', 'student', 'parent'].map((r) => (
          <div key={r} className="card p-5 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl ${colors[r]}`} />
            <div><p className="text-xl font-bold text-slate-900">{items.filter((u) => u.role === r).length}</p><p className="text-xs capitalize text-slate-500">{r}s</p></div>
          </div>
        ))}
      </div>

      <Card title="All accounts" subtitle={`${items.length} users with platform access`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-slate-200"><tr>{['User', 'Email', 'Role', 'Joined', ''].map((h) => <th key={h} className="table-th">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="table-td"><div className="flex items-center gap-3"><Avatar initials={u.initials || u.name.split(' ').map((n) => n[0]).join('')} color={colors[u.role] || 'bg-slate-500'} size="sm" /><span className="font-semibold text-slate-800">{u.name}</span></div></td>
                  <td className="table-td text-xs text-slate-500">{u.email}</td>
                  <td className="table-td"><Badge tone={u.role === 'admin' ? 'Primary' : u.role === 'teacher' ? 'Active' : u.role === 'parent' ? 'Overdue' : 'Pending'}>{u.role}</Badge></td>
                  <td className="table-td text-xs text-slate-500">{u.created_at ? new Date(u.created_at).toLocaleDateString('en-US') : '—'}</td>
                  <td className="table-td">
                    <div className="flex gap-1">
                      <button onClick={() => edit(u)} className="text-xs font-bold text-brand-600 hover:text-brand-700">Edit</button>
                      <button onClick={() => remove(u.id)} className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title={editing ? 'Edit user' : 'Add user'} subtitle="Manage account details and access level" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Full name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div><label className="label">{editing ? 'New password (optional)' : 'Password'}</label><input type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} /></div>
          <div><label className="label">Role</label><select className="input cursor-pointer" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{['admin', 'teacher', 'student', 'parent'].map((r) => <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>)}</select></div>
          <div className="flex gap-2 pt-2"><button type="button" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary flex-1">{editing ? 'Save changes' : 'Create user'}</button></div>
        </form>
      </Modal>
    </>
  )
}
