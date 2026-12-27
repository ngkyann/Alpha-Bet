import { createContext } from 'react'
import type { ShortcutBinding } from '../services/shortcutUtils'
import type { ResolvedTheme, ThemeMode } from '../types/app'

export type AccentPreset = 'indigo' | 'gold' | 'cyan' | 'violet' | 'aurora'
export type DirectoryViewMode = 'grid' | 'orbit'

export const ACCENT_PRESETS: readonly { id: Exclude<AccentPreset, 'aurora'>; swatch: string }[] = [
  { id: 'indigo', swatch: '#6375e8' },
  { id: 'gold', swatch: '#f09436' },
  { id: 'cyan', swatch: '#29b6df' },
  { id: 'violet', swatch: '#9c72f0' },
] as const

export interface PreferencesContextValue {
  theme: ThemeMode
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ThemeMode) => void
  accent: AccentPreset
  auroraUnlocked: boolean
  setAccent: (accent: AccentPreset) => void
  hapticEnabled: boolean
  toggleHaptic: () => void
  starfieldEnabled: boolean
  toggleStarfield: () => void
  tiltEnabled: boolean
  toggleTilt: () => void
  reducedMotion: boolean
  toggleReducedMotion: () => void
  defaultView: DirectoryViewMode
  setDefaultView: (view: DirectoryViewMode) => void
  favToggleShortcut: ShortcutBinding
  setFavToggleShortcut: (binding: ShortcutBinding) => void
  resetFavToggleShortcut: () => void
  canInstallPwa: boolean
  promptInstallPwa: () => Promise<void>
  resetPreferences: () => void
}

export const PreferencesContext = createContext<PreferencesContextValue | null>(null)
