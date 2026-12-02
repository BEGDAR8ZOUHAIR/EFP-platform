import { useState } from 'react'
import { BookOpen, TrendingUp, TrendingDown, Minus, Plus, Download, FileText, Award } from 'lucide-react'
import { grades, students, subjects } from '../data/mockData'
import { PageHeader, Card, Badge, Avatar, Table, ProgressBar } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useCollection } from '../lib/useCollection'
import { downloadCSV } from '../lib/export'
import Modal from '../components/Modal'

const subjectCodes = ['math', 'french', 'science', 'arabic', 'physics', 'history']
const examEmpty = { name: '', date: '', status: 'Upcoming', classes: 1, term: 'Term 2' }
const examFallback = [
  { id: 'EXM-001', name: 'Mid-term Examination', date: 'Mar 12–20, 2026', status: 'Completed', classes: 18, term: 'Term 2' },
  { id: 'EXM-002', name: 'Mathematics Quiz #4', date: 'Mar 18, 2026', status: 'Completed', classes: 6, term: 'Term 2' },
  { id: 'EXM-003', name: 'Second Term Finals', date: 'Apr 2–10, 2026', status: 'Upcoming', classes: 18, term: 'Term 2' },
]

function GradeCell({ value, onClick }) {
  const color = value >= 16 ? 'text-emerald-600 bg-emerald-50' : value >= 14 ? 'text-brand-600 bg-brand-50' : value >= 10 ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50'
  return <button onClick={onClick} className={`inline-flex items-center justify-center w-9 h-8 rounded-lg text-xs font-bold ${color} ${onClick ? 'hover:ring-2 hover:ring-brand-300' : ''}`}>{value}</button>
}

function TrendIcon({ trend }) {
  if (trend === 'up') return <TrendingUp size={15} className="text-emerald-500" />
  if (trend === 'down') return <TrendingDown size={15} className="text-rose-500" />
  return <Minus size={15} className="text-slate-400" />
}

export default function Grades() {
  const { role } = useApp()
  const canEdit = role === 'admin' || role === 'teacher'
  const { items: gradeRows, setItems: setGradeRows, update: updateGrade } = useCollection('/grades', grades)
  const { items: examList, create: createExam } = useCollection('/exams', examFallback)
  const [selectedClass, setSelectedClass] = useState('Grade 10 – A')
  const [term, setTerm] = useState('Term 2 (2025–2026)')
  const [examModal, setExamModal] = useState(false)
  const [examForm, setExamForm] = useState(examEmpty)
  const [entryOpen, setEntryOpen] = useState(false)
  const [entryExam, setEntryExam] = useState(null)
  const [entryStudent, setEntryStudent] = useState('')
  const [entryForm, setEntryForm] = useState({})

  const visibleGrades = gradeRows.filter((g) => !g.class || g.class === selectedClass)

  const openEntry = (exam, studentName) => {
    setEntryExam(exam)
    setEntryStudent(studentName || visibleGrades[0]?.student || '')
    const row = gradeRows.find((g) => g.student === (studentName || visibleGrades[0]?.student))
    setEntryForm(row ? Object.fromEntries(subjectCodes.map((k) => [k, row[k]])) : Object.fromEntries(subjectCodes.map((k) => [k, 10])))
    setEntryOpen(true)
  }

  const saveEntry = async (e) => {
    e.preventDefault()
    const average = +(subjectCodes.reduce((sum, k) => sum + Number(entryForm[k] || 0), 0) / subjectCodes.length).toFixed(1)
    const patch = { ...entryForm, average }
    setGradeRows((rows) => rows.map((r) => r.student === entryStudent ? { ...r, ...patch } : r))
    const row = gradeRows.find((r) => r.student === entryStudent)
    if (row?.id) await updateGrade(row.id, patch)
    setEntryOpen(false)
  }

  const addExam = async (e) => {
    e.preventDefault()
    await createExam({ ...examForm, id: `EXM-${String(examList.length + 1).padStart(3, '0')}` })
    setExamForm(examEmpty)
    setExamModal(false)
  }

  const exportReportCards = () => downloadCSV('report-cards.csv', visibleGrades.map((g) => ({
    ...g, studentClass: g.class || selectedClass,
  })), [
    { label: 'Student', value: 'student' }, { label: 'Class', value: 'studentClass' },
    ...subjectCodes.map((k) => ({ label: k[0].toUpperCase() + k.slice(1), value: k })),
    { label: 'Average', value: 'average' },
  ])

  return (
    <>
      <PageHeader
        title="Gradebook"
        subtitle={canEdit ? 'Record exam results and track student performance.' : 'View your grades and academic progress.'}
        actions={[
          <button key="1" className="btn-secondary" onClick={exportReportCards}><Download size={16} /> Report cards</button>,
          canEdit && <button key="2" className="btn-primary" onClick={() => setExamModal(true)}><Plus size={16} /> Create exam</button>,
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Class average', value: (visibleGrades.reduce((s, g) => s + (g.average || 0), 0) / (visibleGrades.length || 1)).toFixed(1), suffix: '/20', color: 'bg-brand-50 text-brand-600' },
          { label: 'Exams this term', value: examList.length, color: 'bg-violet-50 text-violet-600' },
          { label: 'Pass rate', value: `${Math.round(visibleGrades.filter((g) => g.average >= 10).length / (visibleGrades.length || 1) * 100)}%`, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Needs improvement', value: visibleGrades.filter((g) => g.average < 12).length, color: 'bg-rose-50 text-rose-600' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${s.color} font-bold`}>{s.value.toString().charAt(0)}</div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{s.value}<span className="text-sm text-slate-400 ml-1">{s.suffix}</span></p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <Card title="Grade matrix" subtitle="Scores across all subjects" className="mb-6">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <select className="input w-auto cursor-pointer" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
            <option>Grade 10 – A</option><option>Grade 8 – C</option><option>Grade 6 – A</option>
          </select>
          <select className="input w-auto cursor-pointer" value={term} onChange={(e) => setTerm(e.target.value)}>
            <option>Term 2 (2025–2026)</option><option>Term 1 (2025–2026)</option>
          </select>
          <div className="ml-auto flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-50" /> Excellent</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-brand-50" /> Good</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-50" /> Average</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-rose-50" /> Low</span>
          </div>
        </div>
        <Table headers={['Student', ...subjects.map((s) => s.code), 'Average', 'Trend']}>
          {visibleGrades.map((g) => (
            <tr key={g.student} className="hover:bg-slate-50/70 transition">
              <td className="table-td">
                <div className="flex items-center gap-3">
                  <Avatar initials={g.student.split(' ').map((n) => n[0]).join('')} color={students.find((s) => s.name === g.student)?.color || 'bg-brand-500'} size="sm" />
                  <span className="font-semibold text-slate-800 whitespace-nowrap">{g.student}</span>
                </div>
              </td>
              {subjectCodes.map((k) => <td key={k} className="table-td"><GradeCell value={g[k]} onClick={canEdit ? () => openEntry(null, g.student) : undefined} /></td>)}
              <td className="table-td">
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${g.average >= 14 ? 'text-emerald-600' : g.average >= 10 ? 'text-amber-600' : 'text-rose-600'}`}>{g.average}</span>
                  <ProgressBar value={g.average * 5} color={g.average >= 14 ? 'bg-emerald-500' : g.average >= 10 ? 'bg-amber-500' : 'bg-rose-500'} className="w-12" />
                </div>
              </td>
              <td className="table-td"><TrendIcon trend={g.trend} /></td>
            </tr>
          ))}
        </Table>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card title="Exams & assessments" subtitle={`Current academic term · ${term}`} className="xl:col-span-2">
          <div className="space-y-3">
            {examList.map((e) => {
              const Icon = typeof e.icon === 'function' ? e.icon : (e.status === 'Upcoming' ? Award : FileText)
              return (
                <div key={e.id || e.name} className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-brand-200 hover:bg-brand-50/20 transition">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${e.status === 'Upcoming' ? 'bg-amber-50 text-amber-600' : 'bg-brand-50 text-brand-600'}`}>
                    <Icon size={19} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm">{e.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{e.date} · {e.classes} classes</p>
                  </div>
                  <Badge tone={e.status === 'Upcoming' ? 'Pending' : 'Active'}>{e.status}</Badge>
                  <button onClick={() => openEntry(e)} className="text-xs font-bold text-brand-600 hover:text-brand-700 whitespace-nowrap">{e.status === 'Upcoming' ? 'Setup' : 'View results'}</button>
                </div>
              )
            })}
          </div>
        </Card>

        <Card title="Subject averages" subtitle="Class performance by subject">
          <div className="space-y-4">
            {subjects.map((s, i) => {
              const key = { MATH: 'math', FREN: 'french', SCIE: 'science', ARAB: 'arabic', PHYS: 'physics', HIST: 'history' }[s.code] || s.code.toLowerCase()
              const value = +(visibleGrades.reduce((sum, g) => sum + (g[key] || 0), 0) / (visibleGrades.length || 1)).toFixed(1)
              return (
                <div key={s.id}>
                  <div className="flex justify-between text-xs mb-1.5"><span className="text-slate-600 font-medium">{s.name}</span><span className="font-bold text-slate-800">{value || [13.8, 14.5, 15.1, 14.2, 13.4, 14.7][i]}</span></div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(value || 14) * 5}%`, background: s.color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <Modal open={examModal} title="Create exam" subtitle="Schedule a new assessment" onClose={() => setExamModal(false)}>
        <form onSubmit={addExam} className="space-y-4">
          <div><label className="label">Exam name *</label><input className="input" value={examForm.name} onChange={(e) => setExamForm({ ...examForm, name: e.target.value })} placeholder="e.g. First Term Finals" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Date(s) *</label><input className="input" value={examForm.date} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })} placeholder="Apr 2–10, 2026" required /></div>
            <div><label className="label">Classes</label><input type="number" min="1" className="input" value={examForm.classes} onChange={(e) => setExamForm({ ...examForm, classes: Number(e.target.value) })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Term</label><select className="input cursor-pointer" value={examForm.term} onChange={(e) => setExamForm({ ...examForm, term: e.target.value })}><option>Term 1</option><option>Term 2</option><option>Term 3</option></select></div>
            <div><label className="label">Status</label><select className="input cursor-pointer" value={examForm.status} onChange={(e) => setExamForm({ ...examForm, status: e.target.value })}><option>Upcoming</option><option>Completed</option></select></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setExamModal(false)}>Cancel</button>
            <button className="btn-primary flex-1">Create exam</button>
          </div>
        </form>
      </Modal>

      <Modal open={entryOpen} title={entryExam ? `Results · ${entryExam.name}` : 'Enter grades'} subtitle="Update subject scores for a student" onClose={() => setEntryOpen(false)} width="max-w-2xl">
        <form onSubmit={saveEntry} className="space-y-4">
          <div><label className="label">Student</label><select className="input cursor-pointer" value={entryStudent} onChange={(e) => { setEntryStudent(e.target.value); const row = gradeRows.find((r) => r.student === e.target.value); setEntryForm(row ? Object.fromEntries(subjectCodes.map((k) => [k, row[k]])) : Object.fromEntries(subjectCodes.map((k) => [k, 10]))) }}>
            {visibleGrades.map((g) => <option key={g.student}>{g.student}</option>)}
          </select></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {subjectCodes.map((k) => (
              <div key={k}><label className="label capitalize">{k}</label><input type="number" min="0" max="20" step="0.5" className="input" value={entryForm[k] ?? 10} onChange={(e) => setEntryForm({ ...entryForm, [k]: Number(e.target.value) })} required /></div>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setEntryOpen(false)}>Cancel</button>
            <button className="btn-primary flex-1">Save grades</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
