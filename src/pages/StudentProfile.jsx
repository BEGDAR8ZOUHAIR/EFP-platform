import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, CalendarDays, BookOpen, ClipboardCheck, FileText, Wallet, Download } from 'lucide-react'
import { PageHeader, Card, Badge, Avatar, ProgressBar } from '../components/ui'
import { api, downloadFile } from '../lib/api'

const tabs = [
  { id: 'overview', label: 'Overview', icon: BookOpen },
  { id: 'grades', label: 'Grades', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'fees', label: 'Fees', icon: Wallet },
]

export default function StudentProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [tab, setTab] = useState('overview')
  const [data, setData] = useState({ grades: [], attendance: [], documents: [], invoices: [] })

  useEffect(() => {
    api(`/students/${id}`).then(setStudent).catch(() => {})
    Promise.all([
      api('/grades').catch(() => []),
      api(`/attendance?studentId=${id}`).catch(() => []),
      api('/documents').catch(() => []),
      api('/invoices').catch(() => []),
    ]).then(([grades, attendance, documents, invoices]) => setData({
      grades: grades.filter((g) => g.name === student?.name || g.student === id),
      attendance,
      documents: documents.filter((d) => d.studentId === id),
      invoices: invoices.filter((i) => i.studentId === id || i.student === student?.name),
    }))
  }, [id, student?.name])

  if (!student) return <><PageHeader title="Student profile" /><Card>Loading student...</Card></>

  const grade = data.grades[0]
  const present = data.attendance.filter((a) => a.status === 'present').length

  return (
    <>
      <PageHeader
        title={student.name}
        subtitle={`${student.id} · ${student.class} · ${student.level}`}
        actions={[
          <button key="1" className="btn-secondary" onClick={() => navigate('/students')}><ArrowLeft size={16} /> Back to students</button>,
          <button key="2" className="btn-secondary" onClick={() => navigate(`/monitoring?student=${student.id}`)}><ClipboardCheck size={16} /> Monitoring</button>,
          <button key="3" className="btn-primary" onClick={() => downloadFile(`/reports/report-card/${student.id}`, `${student.id}-report-card.pdf`)}><Download size={16} /> Report card</button>,
        ]}
      />

      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar initials={student.name.split(' ').map((n) => n[0]).join('')} color={student.color} size="lg" />
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center gap-2"><h2 className="text-xl font-bold text-slate-900">{student.name}</h2><Badge tone={student.status}>{student.status}</Badge></div>
            <p className="text-sm text-slate-500 mt-1">Enrolled {student.joined} · Parent: {student.parent}</p>
          </div>
          <div className="flex gap-6">
            {[
              ['Average', grade?.average ?? student.average ?? '—'],
              ['Attendance', `${student.attendance ?? present}%`],
              ['Class', student.class],
            ].map(([k, v]) => <div key={k}><p className="text-xl font-bold text-slate-900">{v}</p><p className="text-xs text-slate-500">{k}</p></div>)}
          </div>
        </div>
      </Card>

      <div className="flex gap-2 mb-5 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${tab === t.id ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Contact information">
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-sm text-slate-600"><Mail size={16} className="text-slate-400" /> {student.email}</p>
              <p className="flex items-center gap-2 text-sm text-slate-600"><Phone size={16} className="text-slate-400" /> {student.phone}</p>
              <p className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} className="text-slate-400" /> Joined {student.joined}</p>
            </div>
          </Card>
          <Card title="Performance snapshot">
            <div className="space-y-4">
              <div><div className="flex justify-between text-sm mb-1.5"><span className="text-slate-600">Attendance</span><span className="font-bold">{student.attendance}%</span></div><ProgressBar value={student.attendance} color="bg-emerald-500" /></div>
              <div><div className="flex justify-between text-sm mb-1.5"><span className="text-slate-600">Average score</span><span className="font-bold">{grade?.average ?? student.average}/20</span></div><ProgressBar value={(grade?.average ?? student.average) * 5} color="bg-brand-600" /></div>
              <div><div className="flex justify-between text-sm mb-1.5"><span className="text-slate-600">Behaviour</span><span className="font-bold">Good</span></div><ProgressBar value={88} color="bg-violet-500" /></div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'grades' && (
        <Card title="Grades" subtitle="Term 2 results">
          {grade ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {['math', 'french', 'science', 'arabic', 'physics', 'history'].map((k) => (
                <div key={k} className="p-4 rounded-xl bg-slate-50 text-center">
                  <p className="text-xs font-bold uppercase text-slate-500">{k}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{grade[k]}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-500">No grades recorded yet.</p>}
        </Card>
      )}

      {tab === 'attendance' && (
        <Card title="Attendance history">
          <div className="space-y-2">
            {data.attendance.length === 0 && <p className="text-sm text-slate-500">No attendance records.</p>}
            {data.attendance.map((a) => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
                <span className="text-sm text-slate-700">{a.date}</span>
                <Badge tone={a.status === 'present' ? 'Active' : a.status === 'absent' ? 'Overdue' : 'Pending'}>{a.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'documents' && (
        <Card title="Documents">
          <div className="space-y-2">
            {data.documents.length === 0 && <p className="text-sm text-slate-500">No documents uploaded.</p>}
            {data.documents.map((d) => (
              <div key={d.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
                <div><p className="text-sm font-semibold text-slate-800">{d.name}</p><p className="text-xs text-slate-500">{d.type} · {d.uploaded}</p></div>
                <a href={d.url || '#'} target="_blank" rel="noreferrer" className="text-brand-600 text-xs font-bold">Open →</a>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === 'fees' && (
        <Card title="Invoices">
          <div className="space-y-2">
            {data.invoices.length === 0 && <p className="text-sm text-slate-500">No invoices found.</p>}
            {data.invoices.map((i) => (
              <div key={i.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200">
                <div><p className="text-sm font-semibold text-slate-800">{i.id}</p><p className="text-xs text-slate-500">Due {i.due}</p></div>
                <div className="text-right"><p className="font-bold text-slate-800">{i.amount} MAD</p><Badge tone={i.status}>{i.status}</Badge></div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  )
}
