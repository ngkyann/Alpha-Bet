import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const THEME_LABELS = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
} as const

export function ThemeToggle() {
  const { theme, cycleTheme } = useTheme()
  const Icon = theme === 'system' ? Monitor : theme === 'light' ? Sun : Moon
  const label = THEME_LABELS[theme]

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycleTheme}
      aria-label={`Theme mode: ${label}. Click to switch.`}
      title={`Theme: ${label}`}
    >
      <Icon size={16} aria-hidden="true" />
      <span className="theme-toggle-label">{label}</span>
    </button>
  )
}
