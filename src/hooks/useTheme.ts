import { useEffect, useState } from 'react'
import type { ResolvedTheme, ThemeMode } from '../types/app'

const STORAGE_KEY = 'alpha-bet-theme'
const LIGHT_SURFACE = '#e9ecef'
const DARK_SURFACE = '#20242b'

function readStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return 'system'
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme)
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)

  const resolvedTheme: ResolvedTheme = theme === 'system' ? systemTheme : theme

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemTheme(media.matches ? 'dark' : 'light')
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolvedTheme
    root.style.colorScheme = resolvedTheme

    const themeColorMeta = document.querySelector('meta[name="theme-color"]')
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', resolvedTheme === 'dark' ? DARK_SURFACE : LIGHT_SURFACE)
    }

    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignore storage persistence errors.
    }
  }, [theme, resolvedTheme])

  const cycleTheme = () => {
    setTheme((current) => (current === 'system' ? 'light' : current === 'light' ? 'dark' : 'system'))
  }

  return { theme, resolvedTheme, setTheme, cycleTheme }
}
