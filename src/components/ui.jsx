import { TrendingUp, TrendingDown, Minus, ChevronRight } from 'lucide-react'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function StatCard({ label, value, change, icon: Icon, iconColor = 'bg-brand-50 text-brand-600', suffix }) {
  const positive = typeof change === 'string' && change.startsWith('+')
  const negative = typeof change === 'string' && change.startsWith('-')
  return (
    <div className="card p-5 hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${iconColor}`}>
          <Icon size={20} strokeWidth={2} />
        </div>
        {change && (
          <span className={`badge ${positive ? 'bg-emerald-50 text-emerald-700' : negative ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
            {positive ? <TrendingUp size={12} /> : negative ? <TrendingDown size={12} /> : <Minus size={12} />}
            {change}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900">
        {value}{suffix && <span className="text-base font-semibold text-slate-400 ml-1">{suffix}</span>}
      </p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  )
}

export function Card({ title, subtitle, action, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
          <div>
            {title && <h2 className="text-base font-bold text-slate-900">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5 pt-2">{children}</div>
    </div>
  )
}

const badgeStyles = {
  Active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  Paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  Present: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  'At risk': 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  Overdue: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  Absent: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
  Late: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
  'On leave': 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/20',
  Primary: 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20',
  Middle: 'bg-violet-50 text-violet-700 ring-1 ring-violet-600/20',
  Secondary: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20',
}

export function Badge({ children, tone }) {
  return <span className={`badge ${badgeStyles[tone] || 'bg-slate-100 text-slate-600'}`}>{children}</span>
}

export function Avatar({ initials, color = 'bg-brand-600', size = 'md' }) {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' }
  return (
    <div className={`${sizes[size]} ${color} rounded-full flex items-center justify-center text-white font-bold shrink-0`}>
      {initials}
    </div>
  )
}

export function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto -mx-5 px-5">
      <table className="w-full min-w-[640px]">
        <thead className="border-b border-slate-200">
          <tr>{headers.map((h) => <th key={h} className="table-th">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  )
}

export function ProgressBar({ value, color = 'bg-brand-600', className = '' }) {
  return (
    <div className={`h-1.5 w-full bg-slate-100 rounded-full overflow-hidden ${className}`}>
      <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function SectionLink({ children, onClick }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
      {children} <ChevronRight size={15} />
    </button>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search...' }) {
  return (
    <input className="input pl-9 max-w-xs" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
  )
}

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="text-center py-12">
      {Icon && <div className="mx-auto p-3 rounded-full bg-slate-100 text-slate-400 w-fit"><Icon size={24} /></div>}
      <p className="mt-3 font-semibold text-slate-700">{title}</p>
      {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
    </div>
  )
}
