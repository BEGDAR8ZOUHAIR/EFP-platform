import { useState } from 'react'
import { School, Users, DoorOpen, Plus, MoreHorizontal, Trash2 } from 'lucide-react'
import { classes, subjects } from '../data/mockData'
import { PageHeader, Card, Badge, Table, ProgressBar } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import Modal from '../components/Modal'

const classEmpty = { name: '', level: 'Primary', teacher: '', room: '', students: 0, capacity: 30 }
const subjectEmpty = { name: '', code: '', teacher: '', color: '#6366f1' }
const palette = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6']

export default function Classes() {
  const { items: classList, create: createClass, update: updateClass, remove: removeClass } = useCollection('/classes', classes)
  const { items: subjectList, create: createSubject, update: updateSubject, remove: removeSubject } = useCollection('/subjects', subjects)
  const [classModal, setClassModal] = useState(false)
  const [subjectModal, setSubjectModal] = useState(false)
  const [editingClass, setEditingClass] = useState(null)
  const [editingSubject, setEditingSubject] = useState(null)
  const [classForm, setClassForm] = useState(classEmpty)
  const [subjectForm, setSubjectForm] = useState(subjectEmpty)

  const submitClass = async (e) => {
    e.preventDefault()
    if (editingClass) await updateClass(editingClass, classForm)
    else await createClass({ ...classForm, id: `CLS-${classList.length + 1}` })
    setClassModal(false)
    setEditingClass(null)
    setClassForm(classEmpty)
  }

  const submitSubject = async (e) => {
    e.preventDefault()
    if (editingSubject) await updateSubject(editingSubject, subjectForm)
    else await createSubject({ ...subjectForm, id: `SUB-${subjectList.length + 1}` })
    setSubjectModal(false)
    setEditingSubject(null)
    setSubjectForm(subjectEmpty)
  }

  const editClass = (c) => { setEditingClass(c.id); setClassForm({ ...classEmpty, ...c }); setClassModal(true) }
  const editSubject = (s) => { setEditingSubject(s.id); setSubjectForm({ ...subjectEmpty, ...s }); setSubjectModal(true) }

  return (
    <>
      <PageHeader
        title="Classes & Subjects"
        subtitle="Organize classes, rooms, subject assignments and capacity."
        actions={[
          <button key="1" className="btn-secondary" onClick={() => { setSubjectForm(subjectEmpty); setEditingSubject(null); setSubjectModal(true) }}><Plus size={16} /> Add subject</button>,
          <button key="2" className="btn-primary" onClick={() => { setClassForm(classEmpty); setEditingClass(null); setClassModal(true) }}><Plus size={16} /> Create class</button>,
        ]}
      />

      <Card title="All classes" subtitle={`${classList.length} active classes for 2025–2026`} className="mb-6">
        <Table headers={['Class', 'Level', 'Homeroom teacher', 'Room', 'Enrollment', 'Status', '']}>
          {classList.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/70 transition">
              <td className="table-td">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center"><School size={18} /></div>
                  <span className="font-semibold text-slate-800">{c.name}</span>
                </div>
              </td>
              <td className="table-td"><Badge tone={c.level}>{c.level}</Badge></td>
              <td className="table-td">{c.teacher}</td>
              <td className="table-td"><span className="inline-flex items-center gap-1.5 text-slate-500"><DoorOpen size={14} /> {c.room}</span></td>
              <td className="table-td">
                <div className="flex items-center gap-2">
                  <ProgressBar value={(c.students / c.capacity) * 100} color={c.students / c.capacity > 0.9 ? 'bg-amber-500' : 'bg-brand-600'} className="w-20" />
                  <span className="text-xs font-semibold whitespace-nowrap">{c.students}/{c.capacity}</span>
                </div>
              </td>
              <td className="table-td"><Badge tone="Active">Active</Badge></td>
              <td className="table-td">
                <div className="flex gap-1">
                  <button onClick={() => editClass(c)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="Edit class"><MoreHorizontal size={18} /></button>
                  <button onClick={() => removeClass(c.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600" title="Delete class"><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>

      <Card title="Subjects" subtitle={`${subjectList.length} subjects in the curriculum`} className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjectList.map((s) => (
            <div key={s.id} className="p-5 rounded-2xl border border-slate-200 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ background: s.color }}>
                  {s.code.slice(0, 2)}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => editSubject(s)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400"><MoreHorizontal size={18} /></button>
                  <button onClick={() => removeSubject(s.id)} className="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button>
                </div>
              </div>
              <h3 className="mt-4 font-bold text-slate-800">{s.name}</h3>
              <p className="text-xs text-slate-500 mt-1">Code: {s.code}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-sm text-slate-600">
                <Users size={15} className="text-slate-400" />
                <span>{s.teacher}</span>
              </div>
            </div>
          ))}
          <button onClick={() => { setSubjectForm(subjectEmpty); setEditingSubject(null); setSubjectModal(true) }} className="min-h-[168px] rounded-2xl border-2 border-dashed border-slate-200 hover:border-brand-400 hover:bg-brand-50/30 transition flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-brand-600">
            <Plus size={24} />
            <span className="text-sm font-semibold">Add subject</span>
          </button>
        </div>
      </Card>

      <Modal open={classModal} title={editingClass ? 'Edit class' : 'Create class'} subtitle="Class details, homeroom teacher and room" onClose={() => setClassModal(false)}>
        <form onSubmit={submitClass} className="space-y-4">
          <div><label className="label">Class name *</label><input className="input" value={classForm.name} onChange={(e) => setClassForm({ ...classForm, name: e.target.value })} placeholder="e.g. Grade 9 – A" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Level</label><select className="input cursor-pointer" value={classForm.level} onChange={(e) => setClassForm({ ...classForm, level: e.target.value })}>{['Primary', 'Middle', 'Secondary'].map((l) => <option key={l}>{l}</option>)}</select></div>
            <div><label className="label">Room</label><input className="input" value={classForm.room} onChange={(e) => setClassForm({ ...classForm, room: e.target.value })} placeholder="R-101" /></div>
          </div>
          <div><label className="label">Homeroom teacher</label><input className="input" value={classForm.teacher} onChange={(e) => setClassForm({ ...classForm, teacher: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Enrolled students</label><input type="number" min="0" className="input" value={classForm.students} onChange={(e) => setClassForm({ ...classForm, students: Number(e.target.value) })} /></div>
            <div><label className="label">Capacity</label><input type="number" min="1" className="input" value={classForm.capacity} onChange={(e) => setClassForm({ ...classForm, capacity: Number(e.target.value) })} /></div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setClassModal(false)}>Cancel</button>
            <button className="btn-primary flex-1">{editingClass ? 'Save changes' : 'Create class'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={subjectModal} title={editingSubject ? 'Edit subject' : 'Add subject'} subtitle="Curriculum subject and assigned teacher" onClose={() => setSubjectModal(false)}>
        <form onSubmit={submitSubject} className="space-y-4">
          <div><label className="label">Subject name *</label><input className="input" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Code *</label><input className="input" value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value.toUpperCase().slice(0, 5) })} placeholder="MATH" required /></div>
            <div><label className="label">Teacher</label><input className="input" value={subjectForm.teacher} onChange={(e) => setSubjectForm({ ...subjectForm, teacher: e.target.value })} /></div>
          </div>
          <div><label className="label">Color</label><div className="flex gap-2">{palette.map((c) => <button type="button" key={c} onClick={() => setSubjectForm({ ...subjectForm, color: c })} className={`w-8 h-8 rounded-lg border-2 ${subjectForm.color === c ? 'border-slate-900' : 'border-transparent'}`} style={{ background: c }} />)}</div></div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setSubjectModal(false)}>Cancel</button>
            <button className="btn-primary flex-1">{editingSubject ? 'Save changes' : 'Add subject'}</button>
          </div>
        </form>
      </Modal>
    </>
  )
}
