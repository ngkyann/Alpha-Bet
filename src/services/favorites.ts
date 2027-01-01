const FAVORITES_KEY = 'alpha-bet-favorites'
const listeners = new Set<(ids: string[]) => void>()
let storageListenerAttached = false

function emitFavorites(ids: string[]): void {
  for (const listener of listeners) {
    listener(ids)
  }
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key === FAVORITES_KEY || event.key === null) {
    emitFavorites(readFavoriteIds())
  }
}

export function subscribeFavorites(listener: (ids: string[]) => void): () => void {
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

export function readFavoriteIds(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    const seen = new Set<string>()
    const clean: string[] = []
    for (const item of parsed) {
      if (typeof item !== 'string') continue
      const normalized = item.trim().toLowerCase()
      if (!normalized || seen.has(normalized)) continue
      seen.add(normalized)
      clean.push(normalized)
    }
    return clean
  } catch {
    return []
  }
}

function writeFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids))
  } catch {
    // Ignore storage write errors in restricted contexts.
  }
}

export function isFavoriteId(appId: string): boolean {
  return readFavoriteIds().includes(appId.trim().toLowerCase())
}

export function toggleFavoriteId(appId: string): { ids: string[]; added: boolean } {
  const normalized = appId.trim().toLowerCase()
  const current = readFavoriteIds()
  if (!normalized) return { ids: current, added: false }

  const exists = current.includes(normalized)
  const next = exists ? current.filter((id) => id !== normalized) : [normalized, ...current]
  writeFavoriteIds(next)
  emitFavorites(next)
  return { ids: next, added: !exists }
}

export function clearFavoriteIds(): void {
  try {
    localStorage.removeItem(FAVORITES_KEY)
  } catch {
    // Ignore storage clear errors.
  }
  emitFavorites([])
}
