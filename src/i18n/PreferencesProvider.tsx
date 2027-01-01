import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { readHapticPreference, triggerHaptic, writeHapticPreference } from '../services/haptics'
import {
  DEFAULT_FAV_TOGGLE_SHORTCUT,
  parseShortcut,
  serializeShortcut,
  type ShortcutBinding,
} from '../services/shortcutUtils'
import type { ResolvedTheme, ThemeMode } from '../types/app'
import { OverlayContext } from './overlayContext'
import { PreferencesContext, type AccentPreset, type DirectoryViewMode } from './preferencesContext'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const THEME_STORAGE_KEY = 'alpha-bet-theme'
const ACCENT_STORAGE_KEY = 'alpha-bet-accent'
const AURORA_UNLOCKED_KEY = 'alpha-bet-aurora-unlocked'
const STARFIELD_STORAGE_KEY = 'alpha-bet-starfield'
const TILT_STORAGE_KEY = 'alpha-bet-tilt'
const MOTION_STORAGE_KEY = 'alpha-bet-motion'
const VIEW_STORAGE_KEY = 'alpha-bet-dir-view'
const FAV_SHORTCUT_KEY = 'alpha-bet-shortcut-fav-toggle'
const LIGHT_SURFACE = '#e9ecef'
const DARK_SURFACE = '#1b1f26'

function readStoredFavShortcut(): ShortcutBinding {
  try {
    return parseShortcut(localStorage.getItem(FAV_SHORTCUT_KEY)) ?? DEFAULT_FAV_TOGGLE_SHORTCUT
  } catch {
    return DEFAULT_FAV_TOGGLE_SHORTCUT
  }
}

function vibrateConfirmation(): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(12)
    } catch {
      // Ignore vibration errors.
    }
  }
}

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
  const [auroraUnlocked, setAuroraUnlocked] = useState<boolean>(
    () => readStoredAccent() === 'aurora' || readBoolean(AURORA_UNLOCKED_KEY, false),
  )
  const [hapticEnabled, setHapticState] = useState<boolean>(readHapticPreference)
  const hapticRef = useRef(hapticEnabled)
  const [starfieldEnabled, setStarfieldState] = useState<boolean>(() =>
    readBoolean(STARFIELD_STORAGE_KEY, true),
  )
  const starfieldRef = useRef(starfieldEnabled)
  const [tiltEnabled, setTiltState] = useState<boolean>(() =>
    readBoolean(TILT_STORAGE_KEY, true),
  )
  const tiltRef = useRef(tiltEnabled)
  const [reducedMotion, setReducedMotionState] = useState<boolean>(readStoredReducedMotion)
  const [defaultView, setDefaultViewState] = useState<DirectoryViewMode>(readStoredView)
  const [favToggleShortcut, setFavToggleShortcutState] =
    useState<ShortcutBinding>(readStoredFavShortcut)
  const [commandOpen, setCommandOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [recordingShortcut, setRecordingShortcutState] = useState(false)
  const recordingShortcutRef = useRef(false)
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

  // Global modal shortcuts: Ctrl/Cmd+K (Command Palette), Ctrl/Cmd+, (Settings), Ctrl/Cmd+/ (Keymap).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (recordingShortcutRef.current) return
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return
      const key = event.key.toLowerCase()
      if (key === 'k' && !event.shiftKey) {
        event.preventDefault()
        setSettingsOpen(false)
        setShortcutsOpen(false)
        setCommandOpen((current) => !current)
      } else if (key === ',' && !event.shiftKey) {
        event.preventDefault()
        setCommandOpen(false)
        setShortcutsOpen(false)
        setSettingsOpen((current) => !current)
      } else if (key === '/' && !event.shiftKey) {
        event.preventDefault()
        setCommandOpen(false)
        setSettingsOpen(false)
        setShortcutsOpen((current) => !current)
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

  const setAccent = useCallback((next: AccentPreset) => {
    triggerHaptic(8)
    setAccentState(next)
    if (next === 'aurora') {
      writeBoolean(AURORA_UNLOCKED_KEY, true)
      setAuroraUnlocked(true)
    }
  }, [])

  const toggleHaptic = useCallback(() => {
    const next = !hapticRef.current
    hapticRef.current = next
    writeHapticPreference(next)
    setHapticState(next)
    if (next) vibrateConfirmation()
  }, [])

  const toggleStarfield = useCallback(() => {
    triggerHaptic(6)
    const next = !starfieldRef.current
    starfieldRef.current = next
    writeBoolean(STARFIELD_STORAGE_KEY, next)
    setStarfieldState(next)
  }, [])

  const toggleTilt = useCallback(() => {
    triggerHaptic(6)
    const next = !tiltRef.current
    tiltRef.current = next
    writeBoolean(TILT_STORAGE_KEY, next)
    setTiltState(next)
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

  const setFavToggleShortcut = useCallback((binding: ShortcutBinding) => {
    triggerHaptic(8)
    setFavToggleShortcutState(binding)
    try {
      localStorage.setItem(FAV_SHORTCUT_KEY, serializeShortcut(binding))
    } catch {
      // Ignore storage persistence errors.
    }
  }, [])

  const resetFavToggleShortcut = useCallback(() => {
    triggerHaptic(6)
    setFavToggleShortcutState(DEFAULT_FAV_TOGGLE_SHORTCUT)
    try {
      localStorage.removeItem(FAV_SHORTCUT_KEY)
    } catch {
      // Ignore storage persistence errors.
    }
  }, [])

  const setRecordingShortcut = useCallback((recording: boolean) => {
    recordingShortcutRef.current = recording
    setRecordingShortcutState(recording)
  }, [])

  const openCommandPalette = useCallback(() => {
    triggerHaptic(6)
    setSettingsOpen(false)
    setShortcutsOpen(false)
    setCommandOpen(true)
  }, [])

  const closeCommandPalette = useCallback(() => {
    setCommandOpen(false)
  }, [])

  const openSettings = useCallback(() => {
    triggerHaptic(6)
    setCommandOpen(false)
    setShortcutsOpen(false)
    setSettingsOpen(true)
  }, [])

  const closeSettings = useCallback(() => {
    setSettingsOpen(false)
  }, [])

  const openShortcuts = useCallback(() => {
    triggerHaptic(6)
    setCommandOpen(false)
    setSettingsOpen(false)
    setShortcutsOpen(true)
  }, [])

  const closeShortcuts = useCallback(() => {
    setShortcutsOpen(false)
  }, [])

  const promptInstallPwa = useCallback(async () => {
    const promptEvent = deferredInstallRef.current
    if (!promptEvent) return
    triggerHaptic(10)
    deferredInstallRef.current = null
    setCanInstallPwa(false)
    try {
      await promptEvent.prompt()
      await promptEvent.userChoice
    } catch {
      // Browser may reject if prompt was already consumed or dismissed.
    }
  }, [])

  const resetPreferences = useCallback(() => {
    triggerHaptic(10)
    setThemeState('system')
    setAccentState('indigo')
    hapticRef.current = true
    writeHapticPreference(true)
    setHapticState(true)
    starfieldRef.current = true
    writeBoolean(STARFIELD_STORAGE_KEY, true)
    setStarfieldState(true)
    tiltRef.current = true
    writeBoolean(TILT_STORAGE_KEY, true)
    setTiltState(true)
    setReducedMotionState(false)
    setDefaultViewState('grid')
    setFavToggleShortcutState(DEFAULT_FAV_TOGGLE_SHORTCUT)
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, 'grid')
      localStorage.removeItem(FAV_SHORTCUT_KEY)
    } catch {
      // Ignore storage errors.
    }
  }, [])

  const preferencesValue = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      accent,
      auroraUnlocked,
      setAccent,
      hapticEnabled,
      toggleHaptic,
      starfieldEnabled,
      toggleStarfield,
      tiltEnabled,
      toggleTilt,
      reducedMotion,
      toggleReducedMotion,
      defaultView,
      setDefaultView,
      favToggleShortcut,
      setFavToggleShortcut,
      resetFavToggleShortcut,
      canInstallPwa,
      promptInstallPwa,
      resetPreferences,
    }),
    [
      accent,
      auroraUnlocked,
      canInstallPwa,
      defaultView,
      favToggleShortcut,
      hapticEnabled,
      promptInstallPwa,
      reducedMotion,
      resetFavToggleShortcut,
      resetPreferences,
      resolvedTheme,
      setAccent,
      setDefaultView,
      setFavToggleShortcut,
      setTheme,
      starfieldEnabled,
      theme,
      tiltEnabled,
      toggleHaptic,
      toggleReducedMotion,
      toggleStarfield,
      toggleTilt,
    ],
  )

  const overlayValue = useMemo(
    () => ({
      commandOpen,
      openCommandPalette,
      closeCommandPalette,
      settingsOpen,
      openSettings,
      closeSettings,
      shortcutsOpen,
      openShortcuts,
      closeShortcuts,
      recordingShortcut,
      setRecordingShortcut,
    }),
    [
      closeCommandPalette,
      closeSettings,
      closeShortcuts,
      commandOpen,
      openCommandPalette,
      openSettings,
      openShortcuts,
      recordingShortcut,
      setRecordingShortcut,
      settingsOpen,
      shortcutsOpen,
    ],
  )

  return (
    <PreferencesContext.Provider value={preferencesValue}>
      <OverlayContext.Provider value={overlayValue}>{children}</OverlayContext.Provider>
    </PreferencesContext.Provider>
  )
}
