import { useContext } from 'react'
import { OverlayContext } from '../i18n/overlayContext'

export function useOverlay() {
  const ctx = useContext(OverlayContext)
  if (!ctx) {
    throw new Error('useOverlay must be used inside PreferencesProvider')
  }
  return ctx
}
