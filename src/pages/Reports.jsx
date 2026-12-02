import { useState } from 'react'
import { FileText, Award, Download, ExternalLink, BarChart3, Wallet, Users } from 'lucide-react'
import { PageHeader, Card, Avatar } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import { downloadFile, openInNewTab } from '../lib/api'
import { downloadCSV } from '../lib/export'

const reportTypes = [
  { id: 'card', title: 'Student Report Card', desc: 'Official Term 2 report with subject scores, average and teacher comments.', icon: FileText, color: 'bg-brand-50 text-brand-600', path: (id) => `/reports/report-card/${id}`, file: 'report-card.pdf' },
  { id: 'cert', title: 'Achievement Certificate', desc: 'Certificate of achievement for outstanding academic performance.', icon: Award, color: 'bg-amber-50 text-amber-600', path: (id) => `/reports/certificate/${id}`, file: 'certificate.pdf' },
]

export default function Reports() {
  const { items: students } = useCollection('/students', [])
  const { items: grades } = useCollection('/grades', [])
  const { items: invoices } = useCollection('/invoices', [])
  const [selected, setSelected] = useState('')
  const student = students.find((s) => s.id === selected) || students[0]

  const generate = (kind) => {
    if (kind === 'enrollment') downloadCSV('enrollment-report.csv', students, [
      { label: 'ID', value: 'id' }, { label: 'Name', value: 'name' }, { label: 'Class', value: 'class' },
      { label: 'Level', value: 'level' }, { label: 'Status', value: 'status' }, { label: 'Joined', value: 'joined' },
    ])
    if (kind === 'academic') downloadCSV('academic-analysis.csv', grades, [
      { label: 'Student', value: 'student' }, { label: 'Math', value: 'math' }, { label: 'French', value: 'french' },
      { label: 'Science', value: 'science' }, { label: 'Arabic', value: 'arabic' }, { label: 'Physics', value: 'physics' },
      { label: 'History', value: 'history' }, { label: 'Average', value: 'average' },
    ])
    if (kind === 'financial') downloadCSV('financial-statement.csv', invoices, [
      { label: 'Invoice', value: 'id' }, { label: 'Student', value: 'student' }, { label: 'Amount', value: 'amount' },
      { label: 'Due', value: 'due' }, { label: 'Status', value: 'status' },
    ])
  }

  return (
    <>
      <PageHeader title="Reports & Documents" subtitle="Generate official report cards, certificates and summaries." />

      <Card title="Select a student" subtitle="Reports will be generated for the selected student" className="mb-6">
        <div className="flex flex-wrap gap-2">
          {students.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelected(s.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition ${student?.id === s.id ? 'border-brand-500 bg-brand-50 text-brand-700 font-semibold' : 'border-slate-200 hover:border-brand-300'}`}
            >
              <Avatar initials={s.name.split(' ').map((n) => n[0]).join('')} color={s.color} size="sm" />
              {s.name}
            </button>
          ))}
        </div>
      </Card>

      {student && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {reportTypes.map((r) => (
              <div key={r.id} className="card p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${r.color}`}><r.icon size={24} /></div>
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">{r.title}</h3>
                    <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{r.desc}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-6">
                  <button onClick={() => openInNewTab(r.path(student.id))} className="btn-secondary flex-1"><ExternalLink size={16} /> Preview</button>
                  <button onClick={() => downloadFile(r.path(student.id), `${student.id}-${r.file}`)} className="btn-primary flex-1"><Download size={16} /> Download PDF</button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card title="Student summary" subtitle={`${student.name} · ${student.class}`}>
              <div className="space-y-3">
                {[
                  ['Student ID', student.id],
                  ['Level', student.level],
                  ['General average', `${student.average} / 20`],
                  ['Attendance', `${student.attendance}%`],
                  ['Status', student.status],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm border-b border-slate-100 pb-2 last:border-0">
                    <span className="text-slate-500">{k}</span><span className="font-semibold text-slate-800">{v}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Other reports" subtitle="School-wide documents" className="lg:col-span-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'enrollment', icon: Users, title: 'Enrollment report', desc: 'Students by class and level' },
                  { id: 'academic', icon: BarChart3, title: 'Academic analysis', desc: 'Performance trends and averages' },
                  { id: 'financial', icon: Wallet, title: 'Financial statement', desc: 'Fees collected and outstanding' },
                ].map((r) => (
                  <button key={r.title} onClick={() => generate(r.id)} className="p-4 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-brand-50/30 text-left transition">
                    <r.icon size={20} className="text-brand-600 mb-2" />
                    <p className="text-sm font-bold text-slate-800">{r.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{r.desc}</p>
                    <p className="text-xs font-bold text-brand-600 mt-3">Generate →</p>
                  </button>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  )
}
