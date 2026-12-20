import { useContext } from 'react'
import { PreferencesContext, type PreferencesContextValue } from '../i18n/preferencesContext'

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext)
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider')
  }
  return ctx
}
