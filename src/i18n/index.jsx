import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { dictionary } from './dictionary'

const STORAGE_KEY = 'ecole_language'
const LanguageContext = createContext(null)

export const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
  { id: 'ar', label: 'العربية' },
]

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Translate one visible English string into the active language. */
export function lookup(text, language) {
  if (language === 'en' || !text) return text
  const trimmed = text.trim()
  if (!trimmed || !/[A-Za-z]{2}/.test(trimmed)) return text

  const numbers = []
  const key = trimmed.replace(/\d[\d,]*/g, (match) => {
    numbers.push(match)
    return '{n}'
  })

  let entry = dictionary[key] || dictionary[trimmed]
  if (!entry) {
    const match = Object.entries(dictionary).find(([source]) => source.toLowerCase() === key.toLowerCase())
    entry = match?.[1]
  }

  let wildcardValue = ''
  if (!entry) {
    for (const [source, value] of Object.entries(dictionary)) {
      if (!source.includes('*')) continue
      const pattern = new RegExp(`^${source.split('*').map(escapeRegExp).join('(.*)')}$`)
      const match = key.match(pattern)
      if (match) {
        entry = value
        wildcardValue = match[1] || ''
        break
      }
    }
  }
  if (!entry) return text

  const index = language === 'ar' ? 1 : 0
  let translated = entry[index] || entry[0]
  if (wildcardValue) translated = translated.replace('*', wildcardValue)
  numbers.forEach((number) => { translated = translated.replace('{n}', number) })
  return text.replace(trimmed, translated)
}

function translateTextNode(node, language) {
  const parent = node.parentElement
  if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName) || parent.closest('[data-no-translate]')) return

  if (node.__i18nOriginal === undefined) node.__i18nOriginal = node.nodeValue
  if (node.__i18nLang === language && node.nodeValue === node.__i18nRendered) return
  if (node.__i18nLang === language) node.__i18nOriginal = node.nodeValue

  const next = language === 'en' ? node.__i18nOriginal : lookup(node.__i18nOriginal, language)
  if (node.nodeValue !== next) node.nodeValue = next
  node.__i18nLang = language
  node.__i18nRendered = next
}

const ATTRS = ['placeholder', 'title', 'aria-label']

function translateAttributes(element, language) {
  if (element.__i18nAttrLang === language) {
    const changed = ATTRS.some((attr) => element.getAttribute(attr) !== element.__i18nAttrRendered?.[attr])
    if (!changed) return
  }
  if (!element.__i18nAttrOriginal) element.__i18nAttrOriginal = {}
  if (!element.__i18nAttrRendered) element.__i18nAttrRendered = {}

  ATTRS.forEach((attr) => {
    const value = element.getAttribute(attr)
    if (value === null) return
    if (element.__i18nAttrOriginal[attr] === undefined) element.__i18nAttrOriginal[attr] = value
    const base = element.__i18nAttrOriginal[attr]
    const next = language === 'en' ? base : lookup(base, language)
    if (value !== next) element.setAttribute(attr, next)
    element.__i18nAttrRendered[attr] = next
  })
  element.__i18nAttrLang = language
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return LANGUAGES.some((l) => l.id === saved) ? saved : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.classList.toggle('rtl', language === 'ar')
    try { localStorage.setItem(STORAGE_KEY, language) } catch { /* storage disabled */ }
  }, [language])

  useEffect(() => {
    const root = document.getElementById('root')
    if (!root) return undefined

    let scheduled = false
    const scan = () => {
      scheduled = false
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) translateTextNode(walker.currentNode, language)
      root.querySelectorAll('*').forEach((element) => translateAttributes(element, language))
    }

    scan()
    const observer = new MutationObserver(() => {
      if (scheduled) return
      scheduled = true
      queueMicrotask(scan)
    })
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    })
    return () => observer.disconnect()
  }, [language])

  const value = { language, setLanguage, t: useCallback((text) => lookup(text, language), [language]) }
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
