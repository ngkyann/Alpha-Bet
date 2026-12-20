import { usePreferences } from './usePreferences'

export function useTheme() {
  const { theme, resolvedTheme, setTheme, cycleTheme } = usePreferences()
  return { theme, resolvedTheme, setTheme, cycleTheme }
}
