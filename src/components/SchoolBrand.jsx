import { SCHOOL } from '../data/school'

export default function SchoolBrand({ light = false, compact = false }) {
  return (
    <div className="flex items-center gap-2.5" data-no-translate>
      <img
        src={SCHOOL.logo}
        alt={`${SCHOOL.name} logo`}
        className={`${compact ? 'w-9 h-9' : 'w-11 h-11'} rounded-xl object-cover bg-white shadow-sm ${light ? 'ring-2 ring-white/30' : 'ring-1 ring-slate-200'}`}
      />
      <div className="min-w-0">
        <p className={`font-extrabold leading-tight tracking-tight truncate ${compact ? 'text-sm' : 'text-lg'} ${light ? 'text-white' : 'text-slate-900'}`}>
          {SCHOOL.name}
        </p>
        <p className={`text-[10px] font-semibold tracking-wide truncate ${light ? 'text-white/60' : 'text-slate-400'}`}>
          <span>{SCHOOL.nameArabic}</span> · <span>Student Monitoring</span>
        </p>
      </div>
    </div>
  )
}
