import { createContext } from 'react'
import type { Language, Translations } from './translations'

export interface LanguageContextValue {
  lang: Language
  t: Translations
  setLang: (lang: Language) => void
  toggleLang: () => void
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)
