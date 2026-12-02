import { useState } from 'react'
import { Wallet, CheckCircle2, Clock, AlertCircle, Download, Plus, Receipt, Send, CreditCard } from 'lucide-react'
import { invoices } from '../data/mockData'
import { PageHeader, Card, Badge, Table, ProgressBar } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useCollection } from '../lib/useCollection'
import { api, downloadFile } from '../lib/api'
import { downloadCSV } from '../lib/export'
import Modal from '../components/Modal'

const invoiceEmpty = { student: '', class: '', amount: '', due: '', status: 'Pending' }

export default function Fees() {
  const { role } = useApp()
  const isParent = role === 'parent'
  const [filter, setFilter] = useState('All')
  const { items: list, create, update } = useCollection('/invoices', invoices)
  const [invoiceModal, setInvoiceModal] = useState(false)
  const [invoiceForm, setInvoiceForm] = useState(invoiceEmpty)

  const addInvoice = async (e) => {
    e.preventDefault()
    await create({
      ...invoiceForm,
      id: `INV-2026-${String(140 + list.length).padStart(4, '0')}`,
      amount: Number(invoiceForm.amount),
      due: invoiceForm.due || new Date().toISOString().slice(0, 10),
    })
    setInvoiceForm(invoiceEmpty)
    setInvoiceModal(false)
  }

  const filtered = filter === 'All' ? list : list.filter((i) => i.status === filter)
  const total = list.reduce((a, i) => a + i.amount, 0)
  const paid = list.filter((i) => i.status === 'Paid').reduce((a, i) => a + i.amount, 0)
  const overdue = list.filter((i) => i.status === 'Overdue').reduce((a, i) => a + i.amount, 0)

  const handleRemind = async (id) => {
    await update(id, { status: 'Pending', lastReminder: new Date().toISOString() })
    await api(`/invoices/${id}/remind`, { method: 'POST' }).catch(() => {})
  }

  const handlePay = async (id) => {
    await update(id, { status: 'Paid', paid: new Date().toISOString().slice(0, 10), method: 'Card' })
    await api(`/invoices/${id}/pay`, { method: 'POST', body: { method: 'Card' } }).catch(() => {})
  }

  return (
    <>
      <PageHeader
        title="Fees & Payments"
        subtitle={isParent ? 'View and pay your child’s school fees.' : 'Track tuition invoices, payments and outstanding balances.'}
        actions={[
          <button key="1" className="btn-secondary" onClick={() => downloadCSV('statements.csv', filtered, [
            { label: 'Invoice', value: 'id' }, { label: 'Student', value: 'student' }, { label: 'Class', value: 'class' },
            { label: 'Amount (MAD)', value: 'amount' }, { label: 'Due', value: 'due' }, { label: 'Status', value: 'status' },
          ])}><Download size={16} /> Statements</button>,
          !isParent && <button key="2" className="btn-primary" onClick={() => setInvoiceModal(true)}><Plus size={16} /> Create invoice</button>,
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total billed', value: `${total.toLocaleString()} MAD`, icon: Receipt, color: 'bg-brand-50 text-brand-600' },
          { label: 'Collected', value: `${paid.toLocaleString()} MAD`, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Overdue', value: `${overdue.toLocaleString()} MAD`, icon: AlertCircle, color: 'bg-rose-50 text-rose-600' },
          { label: 'Collection rate', value: `${Math.round((total ? paid / total : 0) * 100)}%`, icon: Wallet, color: 'bg-amber-50 text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}><s.icon size={20} /></div>
            <p className="mt-4 text-xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Invoices" subtitle={`${filtered.length} invoices in the current term`} className="xl:col-span-2">
          <div className="flex flex-wrap gap-2 mb-5">
            {['All', 'Paid', 'Pending', 'Overdue'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${filter === f ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {f}
              </button>
            ))}
          </div>
          <Table headers={['Invoice', 'Student', 'Amount', 'Due date', 'Status', '']}>
            {filtered.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50/70 transition">
                <td className="table-td"><span className="font-mono text-xs font-semibold text-slate-700">{inv.id}</span></td>
                <td className="table-td">
                  <p className="font-semibold text-slate-800">{inv.student}</p>
                  <p className="text-[11px] text-slate-400">{inv.class}</p>
                </td>
                <td className="table-td font-bold text-slate-800">{inv.amount.toLocaleString()} MAD</td>
                <td className="table-td text-xs">{new Date(inv.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                <td className="table-td"><Badge tone={inv.status}>{inv.status}</Badge></td>
                <td className="table-td">
                  {inv.status === 'Overdue' && !isParent ? (
                    <button onClick={() => handleRemind(inv.id)} className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"><Send size={13} /> Remind</button>
                  ) : inv.status !== 'Paid' && isParent ? (
                    <button onClick={() => handlePay(inv.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-bold hover:bg-brand-700"><CreditCard size={13} /> Pay now</button>
                  ) : (
                    <button onClick={() => downloadFile(`/reports/invoice/${inv.id}`, `${inv.id}.pdf`)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Download invoice PDF"><Download size={16} /></button>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        </Card>

        <div className="space-y-6">
          <Card title="Payment overview" subtitle="Collection progress this term">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2"><span className="text-slate-600">Collected</span><span className="font-bold text-slate-800">{Math.round((total ? paid / total : 0) * 100)}%</span></div>
                <ProgressBar value={(total ? paid / total : 0) * 100} color="bg-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-emerald-50"><p className="text-lg font-bold text-emerald-700">{list.filter((i) => i.status === 'Paid').length}</p><p className="text-[11px] text-emerald-700/70">Paid invoices</p></div>
                <div className="p-3 rounded-xl bg-rose-50"><p className="text-lg font-bold text-rose-700">{list.filter((i) => i.status === 'Overdue').length}</p><p className="text-[11px] text-rose-700/70">Overdue</p></div>
              </div>
            </div>
          </Card>

          <Card title="Payment methods" subtitle="How fees are being paid">
            <div className="space-y-3">
              {[
                { name: 'Bank transfer', pct: 52, color: 'bg-brand-600' },
                { name: 'Card payment', pct: 31, color: 'bg-emerald-500' },
                { name: 'Cash', pct: 17, color: 'bg-amber-500' },
              ].map((m) => (
                <div key={m.name}>
                  <div className="flex justify-between text-xs mb-1.5"><span className="text-slate-600">{m.name}</span><span className="font-bold text-slate-800">{m.pct}%</span></div>
                  <ProgressBar value={m.pct} color={m.color} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={invoiceModal} title="Create invoice" subtitle="Bill a student for tuition or extras" onClose={() => setInvoiceModal(false)}>
        <form onSubmit={addInvoice} className="space-y-4">
          <div><label className="label">Student *</label><input className="input" value={invoiceForm.student} onChange={(e) => setInvoiceForm({ ...invoiceForm, student: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Class</label><input className="input" value={invoiceForm.class} onChange={(e) => setInvoiceForm({ ...invoiceForm, class: e.target.value })} placeholder="Grade 10 – A" /></div>
            <div><label className="label">Amount (MAD) *</label><input type="number" min="1" className="input" value={invoiceForm.amount} onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: e.target.value })} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Due date</label><input type="date" className="input" value={invoiceForm.due} onChange={(e) => setInvoiceForm({ ...invoiceForm, due: e.target.value })} /></div>
            <div><label className="label">Status</label><select className="input cursor-pointer" value={invoiceForm.status} onChange={(e) => setInvoiceForm({ ...invoiceForm, status: e.target.value })}><option>Pending</option><option>Overdue</option><option>Paid</option></select></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setInvoiceModal(false)}>Cancel</button>
            <button className="btn-primary flex-1">Create invoice</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
