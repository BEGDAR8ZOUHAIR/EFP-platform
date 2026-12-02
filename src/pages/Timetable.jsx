import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Printer, Clock } from 'lucide-react'
import { timetable as fallbackRows, subjects } from '../data/mockData'
import { PageHeader, Card } from '../components/ui'
import { useCollection } from '../lib/useCollection'
import Modal from '../components/Modal'

const subjectColor = Object.fromEntries(subjects.map((s) => [s.name, s.color]))
const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
const weekOptions = ['Mar 23 – 27, 2026', 'Mar 30 – Apr 3, 2026', 'Apr 6 – 10, 2026']
const options = ['Break', 'Free', ...subjects.map((s) => s.name)]

export default function Timetable() {
  const [weekIndex, setWeekIndex] = useState(0)
  const [view, setView] = useState('Grade 10 – A')
  const [manageOpen, setManageOpen] = useState(false)
  const { items: schedules, update } = useCollection('/timetable', [
    { id: 'TT-10A', class: 'Grade 10 – A', rows: fallbackRows },
    { id: 'TT-8C', class: 'Grade 8 – C', rows: fallbackRows },
  ])
  const week = weekOptions[weekIndex]
  const schedule = schedules.find((s) => s.class === view) || schedules[0]
  const rows = schedule?.rows || fallbackRows
  const [draft, setDraft] = useState(null)

  const openManage = () => {
    setDraft(rows.map((r) => ({ ...r })))
    setManageOpen(true)
  }

  const setCell = (rowIndex, day, value) => {
    setDraft((prev) => prev.map((r, i) => (i === rowIndex ? { ...r, [day]: value } : r)))
  }

  const save = async () => {
    if (schedule?.id) await update(schedule.id, { rows: draft })
    setManageOpen(false)
  }

  const teachingHours = rows.reduce((sum, r) => sum + days.filter((d) => r[d] !== 'Break' && r[d] !== 'Free').length, 0)
  const freePeriods = rows.reduce((sum, r) => sum + days.filter((d) => r[d] === 'Free').length, 0)

  return (
    <>
      <PageHeader
        title="Timetable"
        subtitle="Weekly class schedule and room assignments."
        actions={[
          <button key="1" className="btn-secondary" onClick={() => window.print()}><Printer size={16} /> Print</button>,
          <button key="2" className="btn-primary" onClick={openManage}><CalendarDays size={16} /> Manage schedule</button>,
        ]}
      />

      <Card title="Weekly schedule" subtitle={`${view} · ${week}`}>
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <select className="input w-auto cursor-pointer" value={view} onChange={(e) => setView(e.target.value)}>
            <option>Grade 10 – A</option><option>Grade 8 – C</option><option>Grade 6 – A</option><option>My schedule</option>
          </select>
          <div className="flex items-center gap-1">
            <button onClick={() => setWeekIndex((i) => Math.max(0, i - 1))} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronLeft size={16} /></button>
            <select className="input w-auto cursor-pointer" value={week} onChange={(e) => setWeekIndex(weekOptions.indexOf(e.target.value))}>
              {weekOptions.map((w) => <option key={w}>{w}</option>)}
            </select>
            <button onClick={() => setWeekIndex((i) => Math.min(weekOptions.length - 1, i + 1))} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronRight size={16} /></button>
          </div>
          <div className="ml-auto flex items-center gap-4 text-[11px] text-slate-500">
            {subjects.slice(0, 4).map((s) => (
              <span key={s.id} className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />{s.name}</span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 px-5">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[110px_repeat(5,1fr)] gap-2 mb-2">
              <div />
              {days.map((d) => <div key={d} className="text-center text-xs font-bold uppercase tracking-wider text-slate-500 py-2">{d}</div>)}
            </div>
            <div className="space-y-2">
              {rows.map((row, i) => (
                <div key={i} className="grid grid-cols-[110px_repeat(5,1fr)] gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 py-3">
                    <Clock size={13} /> {row.time}
                  </div>
                  {days.map((day) => {
                    const subject = row[day]
                    const isBreak = subject === 'Break'
                    const isFree = subject === 'Free'
                    const color = subjectColor[subject]
                    return (
                      <div
                        key={day}
                        className={`rounded-xl px-3 py-3 min-h-[68px] transition hover:scale-[1.02] ${
                          isBreak ? 'bg-slate-100 flex items-center justify-center' :
                          isFree ? 'bg-white border border-dashed border-slate-200 flex items-center justify-center' : ''
                        }`}
                        style={color ? { background: `${color}15`, borderLeft: `3px solid ${color}` } : {}}
                      >
                        {isBreak ? (
                          <span className="text-[11px] font-semibold text-slate-500">☕ Break</span>
                        ) : isFree ? (
                          <span className="text-[11px] text-slate-400">Free period</span>
                        ) : (
                          <>
                            <p className="text-xs font-bold text-slate-800">{subject}</p>
                            <p className="text-[10px] text-slate-500 mt-1">Room {101 + (i % 3) * 100 + (days.indexOf(day) % 4)}</p>
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        {[
          { label: 'Teaching hours / week', value: teachingHours, sub: view },
          { label: 'Subjects', value: new Set(rows.flatMap((r) => days.map((d) => r[d])).filter((s) => s !== 'Break' && s !== 'Free')).size, sub: 'This semester' },
          { label: 'Free periods', value: freePeriods, sub: 'Per week' },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-600 mt-1">{s.label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <Modal open={manageOpen} title="Manage schedule" subtitle={`Edit the weekly timetable for ${view}`} onClose={() => setManageOpen(false)} width="max-w-4xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead><tr><th className="table-th">Time</th>{days.map((d) => <th key={d} className="table-th capitalize">{d}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">
              {(draft || []).map((row, i) => (
                <tr key={i}>
                  <td className="table-td text-xs font-semibold whitespace-nowrap">{row.time}</td>
                  {days.map((d) => (
                    <td key={d} className="table-td">
                      <select className="input py-1.5 text-xs" value={row[d]} onChange={(e) => setCell(i, d, e.target.value)}>
                        {options.map((o) => <option key={o}>{o}</option>)}
                        {row[d] && !options.includes(row[d]) && <option>{row[d]}</option>}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex gap-2 pt-5">
          <button className="btn-secondary flex-1" onClick={() => setManageOpen(false)}>Cancel</button>
          <button className="btn-primary flex-1" onClick={save}>Save schedule</button>
        </div>
      </Modal>
    </>
  )
}
