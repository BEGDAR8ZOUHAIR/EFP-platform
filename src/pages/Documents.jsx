import { useState } from 'react'
import { FileText, Upload, Download, Trash2, Search, FolderOpen } from 'lucide-react'
import { PageHeader, Card, Badge } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import { apiUpload, openInNewTab } from '../lib/api'

export default function Documents() {
  const { items, setItems, remove } = useCollection('/documents', [])
  const [query, setQuery] = useState('')
  const [student, setStudent] = useState('Youssef Alami')
  const [studentId, setStudentId] = useState('STU-1042')
  const [type, setType] = useState('Academic')
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const visible = items.filter((d) => `${d.name} ${d.student} ${d.type}`.toLowerCase().includes(query.toLowerCase()))

  const upload = async (e) => {
    e.preventDefault()
    if (!file) return
    setBusy(true)
    const form = new FormData()
    form.append('file', file)
    form.append('student', student)
    form.append('studentId', studentId)
    form.append('type', type)
    try {
      const doc = await apiUpload('/documents', form)
      setItems((prev) => [doc, ...prev])
      setFile(null)
    } catch { /* offline fallback */ }
    setBusy(false)
  }

  return (
    <>
      <PageHeader title="Documents" subtitle="Store and manage student records and certificates." />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Upload document" subtitle="Attach a file to a student record" className="xl:col-span-1 h-fit">
          <form onSubmit={upload} className="space-y-4">
            <div>
              <label className="label">Student</label>
              <input className="input" value={student} onChange={(e) => setStudent(e.target.value)} />
            </div>
            <div>
              <label className="label">Student ID</label>
              <input className="input" value={studentId} onChange={(e) => setStudentId(e.target.value)} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input cursor-pointer" value={type} onChange={(e) => setType(e.target.value)}>
                {['Academic', 'Identity', 'Health', 'Administrative', 'Other'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">File (max 5MB)</label>
              <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed border-slate-200 hover:border-brand-400 hover:bg-brand-50/30 cursor-pointer transition">
                <Upload size={22} className="text-slate-400" />
                <span className="text-xs font-semibold text-slate-600">{file ? file.name : 'Click to choose a file'}</span>
                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
              </label>
            </div>
            <button type="submit" disabled={busy || !file} className="btn-primary w-full"><Upload size={16} /> {busy ? 'Uploading...' : 'Upload document'}</button>
          </form>
        </Card>

        <Card title="Document library" subtitle={`${visible.length} files`} className="xl:col-span-2">
          <div className="relative mb-5">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search documents..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="space-y-3">
            {visible.length === 0 && <p className="text-sm text-slate-500 text-center py-8">No documents found.</p>}
            {visible.map((d) => (
              <div key={d.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-brand-200 transition">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0"><FileText size={19} /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{d.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{d.student} · {d.uploaded}</p>
                </div>
                <Badge tone={d.type === 'Academic' ? 'Primary' : d.type === 'Health' ? 'Overdue' : undefined}>{d.type}</Badge>
                <span className="text-[11px] text-slate-400 hidden sm:block">{d.size ? `${Math.round(d.size / 1024)} KB` : '—'}</span>
                <div className="flex gap-1">
                  {d.url
                    ? <a href={d.url} target="_blank" rel="noreferrer" title="Open attached file" className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-brand-600"><Download size={16} /></a>
                    : <button onClick={() => openInNewTab(`/reports/document/${d.id}`)} title="Generate document sheet" className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-brand-600"><Download size={16} /></button>}
                  <button onClick={() => remove(d.id)} className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
