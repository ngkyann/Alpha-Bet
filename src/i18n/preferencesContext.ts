import { createContext } from 'react'
import type { ShortcutBinding } from '../services/shortcutUtils'
import type { ResolvedTheme, ThemeMode } from '../types/app'

export type PlanetPreset =
  | 'neptune'
  | 'sun'
  | 'mercury'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'venus'

export type AccentPreset = PlanetPreset | 'aurora'
export type DirectoryViewMode = 'grid' | 'orbit'

export const DEFAULT_ACCENT_PRESET: PlanetPreset = 'neptune'

export interface AccentPresetMeta {
  id: PlanetPreset
  swatch: string
  gradient: string
  glow: string
  hasRing?: boolean
}

export const ACCENT_PRESETS: readonly AccentPresetMeta[] = [
  {
    id: 'neptune',
    swatch: '#6375e8',
    gradient: 'radial-gradient(circle at 32% 28%, #9eb4ff 0%, #566ae0 50%, #242f78 100%)',
    glow: 'rgba(99, 117, 232, 0.45)',
  },
  {
    id: 'sun',
    swatch: '#f59e2d',
    gradient: 'radial-gradient(circle at 35% 32%, #fff2b2 0%, #ffb33d 42%, #e06d1b 100%)',
    glow: 'rgba(245, 158, 45, 0.5)',
  },
  {
    id: 'mercury',
    swatch: '#3ec3df',
    gradient: 'radial-gradient(circle at 30% 28%, #b9eefc 0%, #44b9d6 48%, #1d576e 100%)',
    glow: 'rgba(62, 195, 223, 0.44)',
  },
  {
    id: 'mars',
    swatch: '#ef6452',
    gradient: 'radial-gradient(circle at 32% 28%, #ffb4a1 0%, #e05a47 50%, #7d2219 100%)',
    glow: 'rgba(239, 100, 82, 0.46)',
  },
  {
    id: 'jupiter',
    swatch: '#d98c5f',
    gradient:
      'linear-gradient(162deg, #f3cfb0 0%, #c97f50 28%, #ead3bc 48%, #b8673e 72%, #753e25 100%)',
    glow: 'rgba(217, 140, 95, 0.42)',
  },
  {
    id: 'saturn',
    swatch: '#e0c574',
    gradient: 'radial-gradient(circle at 32% 28%, #fff1be 0%, #d4b464 52%, #755b26 100%)',
    glow: 'rgba(224, 197, 116, 0.44)',
    hasRing: true,
  },
  {
    id: 'venus',
    swatch: '#b884f2',
    gradient: 'radial-gradient(circle at 32% 28%, #ecd4ff 0%, #a56de8 50%, #4b2a7d 100%)',
    glow: 'rgba(184, 132, 242, 0.46)',
  },
] as const

const LEGACY_ACCENT_MAP: Record<string, AccentPreset> = {
  indigo: 'neptune',
  gold: 'sun',
  cyan: 'mercury',
  violet: 'venus',
  neptune: 'neptune',
  sun: 'sun',
  mercury: 'mercury',
  mars: 'mars',
  jupiter: 'jupiter',
  saturn: 'saturn',
  venus: 'venus',
  aurora: 'aurora',
}

export function normalizeAccentPreset(raw: string | null | undefined): AccentPreset {
  if (!raw) return DEFAULT_ACCENT_PRESET
  return LEGACY_ACCENT_MAP[raw] ?? DEFAULT_ACCENT_PRESET
}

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
