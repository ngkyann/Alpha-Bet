import { useLanguage } from '../../hooks/useLanguage'

export function LanguageToggle() {
  const { lang, setLang, t } = useLanguage()

  return (
    <div
      className="lang-toggle"
      role="group"
      aria-label={t.language.switchLabel}
    >
      <button
        type="button"
        className={`lang-option ${lang === 'vi' ? 'is-active' : ''}`}
        onClick={() => setLang('vi')}
        aria-pressed={lang === 'vi'}
        title={t.language.viName}
      >
        VI
      </button>
      <button
        type="button"
        className={`lang-option ${lang === 'en' ? 'is-active' : ''}`}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        title={t.language.enName}
      >
        EN
      </button>
    </div>
  )
}
