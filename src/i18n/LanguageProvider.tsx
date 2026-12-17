import { useEffect, useState, type ReactNode } from 'react'
import { LanguageContext } from './context'
import { TRANSLATIONS, type Language } from './translations'

const LANGUAGE_STORAGE_KEY = 'alpha-bet-lang'

function detectInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (saved === 'vi' || saved === 'en') {
      return saved
    }
  } catch {
    // Ignore storage read errors.
  }

  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('vi')) {
    return 'vi'
  }
  return 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>(detectInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
    } catch {
      // Ignore storage persistence errors.
    }
  }, [lang])

  const toggleLang = () => {
    setLang((current) => (current === 'vi' ? 'en' : 'vi'))
  }

  return (
    <LanguageContext.Provider
      value={{
        lang,
        t: TRANSLATIONS[lang],
        setLang,
        toggleLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}
