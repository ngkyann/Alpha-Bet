import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { readHapticPreference, triggerHaptic, writeHapticPreference } from '../services/haptics'
import type { ResolvedTheme, ThemeMode } from '../types/app'
import { PreferencesContext, type AccentPreset, type DirectoryViewMode } from './preferencesContext'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const THEME_STORAGE_KEY = 'alpha-bet-theme'
const ACCENT_STORAGE_KEY = 'alpha-bet-accent'
const STARFIELD_STORAGE_KEY = 'alpha-bet-starfield'
const TILT_STORAGE_KEY = 'alpha-bet-tilt'
const MOTION_STORAGE_KEY = 'alpha-bet-motion'
const VIEW_STORAGE_KEY = 'alpha-bet-dir-view'
const LIGHT_SURFACE = '#e9ecef'
const DARK_SURFACE = '#1b1f26'

function readBoolean(key: string, defaultValue: boolean): boolean {
  try {
    const saved = localStorage.getItem(key)
    if (saved === '0') return false
    if (saved === '1') return true
  } catch {
    // Ignore storage read errors.
  }
  return defaultValue
}

function writeBoolean(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? '1' : '0')
  } catch {
    // Ignore storage persistence errors.
  }
}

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

function readStoredView(): DirectoryViewMode {
  try {
    return localStorage.getItem(VIEW_STORAGE_KEY) === 'orbit' ? 'orbit' : 'grid'
  } catch {
    return 'grid'
  }
}

function readStoredReducedMotion(): boolean {
  try {
    return localStorage.getItem(MOTION_STORAGE_KEY) === 'reduced'
  } catch {
    return false
  }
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
  const [starfieldEnabled, setStarfieldState] = useState<boolean>(() =>
    readBoolean(STARFIELD_STORAGE_KEY, true),
  )
  const [tiltEnabled, setTiltState] = useState<boolean>(() =>
    readBoolean(TILT_STORAGE_KEY, true),
  )
  const [reducedMotion, setReducedMotionState] = useState<boolean>(readStoredReducedMotion)
  const [defaultView, setDefaultViewState] = useState<DirectoryViewMode>(readStoredView)
  const [commandOpen, setCommandOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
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

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.dataset.motion = 'reduced'
    } else {
      delete document.documentElement.dataset.motion
    }
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, reducedMotion ? 'reduced' : 'default')
    } catch {
      // Ignore storage persistence errors.
    }
  }, [reducedMotion])

  // Global shortcuts: Ctrl/Cmd+K for Command Palette, Ctrl/Cmd+, for Settings.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return
      const key = event.key.toLowerCase()
      if (key === 'k') {
        event.preventDefault()
        setSettingsOpen(false)
        setCommandOpen((current) => !current)
      } else if (key === ',') {
        event.preventDefault()
        setCommandOpen(false)
        setSettingsOpen((current) => !current)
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

  const toggleStarfield = useCallback(() => {
    triggerHaptic(6)
    setStarfieldState((current) => {
      const next = !current
      writeBoolean(STARFIELD_STORAGE_KEY, next)
      return next
    })
  }, [])

  const toggleTilt = useCallback(() => {
    triggerHaptic(6)
    setTiltState((current) => {
      const next = !current
      writeBoolean(TILT_STORAGE_KEY, next)
      return next
    })
  }, [])

  const toggleReducedMotion = useCallback(() => {
    triggerHaptic(6)
    setReducedMotionState((current) => !current)
  }, [])

  const setDefaultView = useCallback((view: DirectoryViewMode) => {
    triggerHaptic(8)
    setDefaultViewState(view)
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, view)
    } catch {
      // Ignore storage persistence errors.
    }
  }, [])

  const openCommandPalette = useCallback(() => {
    triggerHaptic(6)
    setSettingsOpen(false)
    setCommandOpen(true)
  }, [])

  const closeCommandPalette = useCallback(() => {
    setCommandOpen(false)
  }, [])

  const toggleCommandPalette = useCallback(() => {
    triggerHaptic(6)
    setSettingsOpen(false)
    setCommandOpen((current) => !current)
  }, [])

  const openSettings = useCallback(() => {
    triggerHaptic(6)
    setCommandOpen(false)
    setSettingsOpen(true)
  }, [])

  const closeSettings = useCallback(() => {
    setSettingsOpen(false)
  }, [])

  const toggleSettings = useCallback(() => {
    triggerHaptic(6)
    setCommandOpen(false)
    setSettingsOpen((current) => !current)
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

  const resetPreferences = useCallback(() => {
    triggerHaptic(10)
    setThemeState('system')
    setAccentState('indigo')
    writeHapticPreference(true)
    setHapticState(true)
    writeBoolean(STARFIELD_STORAGE_KEY, true)
    setStarfieldState(true)
    writeBoolean(TILT_STORAGE_KEY, true)
    setTiltState(true)
    setReducedMotionState(false)
    setDefaultViewState('grid')
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, 'grid')
    } catch {
      // Ignore storage errors.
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
        starfieldEnabled,
        toggleStarfield,
        tiltEnabled,
        toggleTilt,
        reducedMotion,
        toggleReducedMotion,
        defaultView,
        setDefaultView,
        commandOpen,
        openCommandPalette,
        closeCommandPalette,
        toggleCommandPalette,
        settingsOpen,
        openSettings,
        closeSettings,
        toggleSettings,
        canInstallPwa,
        promptInstallPwa,
        resetPreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}
