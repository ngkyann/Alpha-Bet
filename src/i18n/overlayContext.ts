import { createContext } from 'react'

export interface OverlayContextValue {
  commandOpen: boolean
  openCommandPalette: () => void
  closeCommandPalette: () => void
  settingsOpen: boolean
  openSettings: () => void
  closeSettings: () => void
  shortcutsOpen: boolean
  openShortcuts: () => void
  closeShortcuts: () => void
}

export const OverlayContext = createContext<OverlayContextValue | null>(null)
