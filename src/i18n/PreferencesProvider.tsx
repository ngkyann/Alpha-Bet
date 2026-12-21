import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { readHapticPreference, triggerHaptic, writeHapticPreference } from '../services/haptics'
import type { ResolvedTheme, ThemeMode } from '../types/app'
import { PreferencesContext, type AccentPreset } from './preferencesContext'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const THEME_STORAGE_KEY = 'alpha-bet-theme'
const ACCENT_STORAGE_KEY = 'alpha-bet-accent'
const LIGHT_SURFACE = '#e9ecef'
const DARK_SURFACE = '#1b1f26'

function readStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved
    }
  } catch {
    // Ignore storage read errors.
  }
  return 'system'
}

function readStoredAccent(): AccentPreset {
  try {
    const saved = localStorage.getItem(ACCENT_STORAGE_KEY)
    if (
      saved === 'indigo' ||
      saved === 'gold' ||
      saved === 'cyan' ||
      saved === 'violet' ||
      saved === 'aurora'
    ) {
      return saved
    }
  } catch {
    // Ignore storage read errors.
  }
  return 'indigo'
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme)
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme)
  const [accent, setAccentState] = useState<AccentPreset>(readStoredAccent)
  const [hapticEnabled, setHapticState] = useState<boolean>(readHapticPreference)
  const [commandOpen, setCommandOpen] = useState(false)
  const [canInstallPwa, setCanInstallPwa] = useState(false)
  const deferredInstallRef = useRef<BeforeInstallPromptEvent | null>(null)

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
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage persistence errors.
    }
  }, [theme, resolvedTheme])

  useEffect(() => {
    document.documentElement.dataset.accent = accent
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accent)
    } catch {
      // Ignore storage persistence errors.
    }
  }, [accent])

  // Global Ctrl+K / Cmd+K opens or closes the Command Palette from any route.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((current) => !current)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Listen for browser PWA install prompt (Android Chrome / Desktop Edge & Chrome).
  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    if (isStandalone) return

    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      deferredInstallRef.current = event as BeforeInstallPromptEvent
      setCanInstallPwa(true)
    }

    const onInstalled = () => {
      deferredInstallRef.current = null
      setCanInstallPwa(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const setTheme = useCallback((next: ThemeMode) => {
    triggerHaptic(8)
    setThemeState(next)
  }, [])

  const cycleTheme = useCallback(() => {
    triggerHaptic(8)
    setThemeState((current) =>
      current === 'system' ? 'light' : current === 'light' ? 'dark' : 'system',
    )
  }, [])

  const setAccent = useCallback((next: AccentPreset) => {
    triggerHaptic(8)
    setAccentState(next)
  }, [])

  const setHapticEnabled = useCallback((enabled: boolean) => {
    writeHapticPreference(enabled)
    setHapticState(enabled)
    if (enabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(12)
      } catch {
        // Ignore vibration errors.
      }
    }
  }, [])

  const toggleHaptic = useCallback(() => {
    setHapticState((current) => {
      const next = !current
      writeHapticPreference(next)
      if (next && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(12)
        } catch {
          // Ignore vibration errors.
        }
      }
      return next
    })
  }, [])

  const openCommandPalette = useCallback(() => {
    triggerHaptic(6)
    setCommandOpen(true)
  }, [])

  const closeCommandPalette = useCallback(() => {
    setCommandOpen(false)
  }, [])

  const toggleCommandPalette = useCallback(() => {
    triggerHaptic(6)
    setCommandOpen((current) => !current)
  }, [])

  const promptInstallPwa = useCallback(async () => {
    const promptEvent = deferredInstallRef.current
    if (!promptEvent) return
    triggerHaptic(10)
    await promptEvent.prompt()
    const choice = await promptEvent.userChoice
    if (choice.outcome === 'accepted') {
      deferredInstallRef.current = null
      setCanInstallPwa(false)
    }
  }, [])

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        cycleTheme,
        accent,
        setAccent,
        hapticEnabled,
        setHapticEnabled,
        toggleHaptic,
        commandOpen,
        openCommandPalette,
        closeCommandPalette,
        toggleCommandPalette,
        canInstallPwa,
        promptInstallPwa,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}
