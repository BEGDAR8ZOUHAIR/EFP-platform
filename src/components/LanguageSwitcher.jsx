import { useState } from 'react'
import { Languages, Check } from 'lucide-react'
import { LANGUAGES, useLanguage } from '../i18n'

export default function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage } = useLanguage()
  const [open, setOpen] = useState(false)
  const current = LANGUAGES.find((l) => l.id === language) || LANGUAGES[0]

  return (
    <div className="relative" data-no-translate>
      <button
        onClick={() => setOpen(!open)}
        title="Language / Langue / اللغة"
        className={compact
          ? 'p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition'
          : 'flex items-center gap-2 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:border-brand-300 transition'}
      >
        <Languages size={compact ? 18 : 15} className="text-slate-400" />
        {!compact && <span>{current.label}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-white rounded-2xl border border-slate-200 shadow-xl p-1.5 z-50 fade-in">
          {LANGUAGES.map((option) => (
            <button
              key={option.id}
              onClick={() => { setLanguage(option.id); setOpen(false) }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition ${language === option.id ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span>{option.label}</span>
              {language === option.id && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
