const RECENT_KEY = 'alpha-bet-recent'
const MAX_RECENT = 3
const listeners = new Set<(ids: string[]) => void>()
let storageListenerAttached = false

function emitRecent(ids: string[]): void {
  for (const listener of listeners) {
    listener(ids)
  }
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key === RECENT_KEY || event.key === null) {
    emitRecent(readRecentAppIds())
  }
}

export function subscribeRecentApps(listener: (ids: string[]) => void): () => void {
  listeners.add(listener)
  if (!storageListenerAttached && typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', handleStorageEvent)
    storageListenerAttached = true
  }
  return () => {
    listeners.delete(listener)
    if (
      listeners.size === 0 &&
      storageListenerAttached &&
      typeof window !== 'undefined' &&
      typeof window.removeEventListener === 'function'
    ) {
      window.removeEventListener('storage', handleStorageEvent)
      storageListenerAttached = false
    }
  }
}

export function readRecentAppIds(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.length > 0)
      .slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

export function recordRecentAppId(appId: string): string[] {
  const normalized = appId.trim().toLowerCase()
  if (!normalized) return readRecentAppIds()
  const existing = readRecentAppIds().filter((id) => id !== normalized)
  const next = [normalized, ...existing].slice(0, MAX_RECENT)
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage write errors in private/restricted browsers.
  }
  emitRecent(next)
  return next
}

export function clearRecentAppIds(): void {
  try {
    localStorage.removeItem(RECENT_KEY)
  } catch {
    // Ignore storage clear errors.
  }
  emitRecent([])
}
