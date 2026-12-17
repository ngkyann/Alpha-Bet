import { Monitor, Moon, Sun } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { useTheme } from '../../hooks/useTheme'

export function ThemeToggle() {
  const { theme, cycleTheme } = useTheme()
  const { t } = useLanguage()
  const Icon = theme === 'system' ? Monitor : theme === 'light' ? Sun : Moon
  const label = t.theme[theme]

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycleTheme}
      aria-label={t.theme.ariaLabel(label)}
      title={t.theme.title(label)}
    >
      <Icon size={16} aria-hidden="true" />
      <span className="theme-toggle-label">{label}</span>
    </button>
  )
}
