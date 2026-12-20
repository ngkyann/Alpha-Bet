const HAPTIC_STORAGE_KEY = 'alpha-bet-haptic'

export function readHapticPreference(): boolean {
  try {
    const saved = localStorage.getItem(HAPTIC_STORAGE_KEY)
    if (saved === '0') return false
    if (saved === '1') return true
  } catch {
    // Ignore storage read errors.
  }
  return true
}

export function writeHapticPreference(enabled: boolean): void {
  try {
    localStorage.setItem(HAPTIC_STORAGE_KEY, enabled ? '1' : '0')
  } catch {
    // Ignore storage persistence errors.
  }
}

export function triggerHaptic(durationMs = 8): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return
  }
  if (!readHapticPreference()) {
    return
  }
  try {
    navigator.vibrate(durationMs)
  } catch {
    // Ignore unsupported vibration calls.
  }
}
