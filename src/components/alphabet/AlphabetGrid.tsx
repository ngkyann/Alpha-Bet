import { useRef, type KeyboardEvent } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import type { GreekApp } from '../../types/app'
import { AlphabetItem } from './AlphabetItem'

interface AlphabetGridProps {
  apps: readonly GreekApp[]
  liveWebIds: ReadonlySet<string>
  favoriteIds?: ReadonlySet<string>
  query: string
  onSelect: (app: GreekApp) => void
  onReset: () => void
}

export function AlphabetGrid({
  apps,
  liveWebIds,
  favoriteIds,
  query,
  onSelect,
  onReset,
}: AlphabetGridProps) {
  const { t } = useLanguage()
  const gridRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const grid = gridRef.current
    if (!grid) return

    const buttons = Array.from(grid.querySelectorAll<HTMLButtonElement>('.alphabet-item'))
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (currentIndex === -1) return

    const computed = window.getComputedStyle(grid).gridTemplateColumns
    const columns = Math.max(1, computed.split(' ').filter(Boolean).length)

    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = Math.min(buttons.length - 1, currentIndex + 1)
    else if (event.key === 'ArrowLeft') nextIndex = Math.max(0, currentIndex - 1)
    else if (event.key === 'ArrowDown') nextIndex = Math.min(buttons.length - 1, currentIndex + columns)
    else if (event.key === 'ArrowUp') nextIndex = Math.max(0, currentIndex - columns)
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = buttons.length - 1

    if (nextIndex !== null && nextIndex !== currentIndex) {
      event.preventDefault()
      buttons[nextIndex]?.focus()
    }
  }

  if (apps.length === 0) {
    return (
      <div className="empty-state">
        <p>{query ? t.home.emptyQuery(query) : t.home.emptyFilter}</p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          {t.home.resetFilters}
        </button>
      </div>
    )
  }

  return (
    <div ref={gridRef} className="alphabet-grid" onKeyDown={handleKeyDown}>
      {apps.map((app, index) => (
        <AlphabetItem
          key={app.id}
          app={app}
          index={index}
          isWebLive={liveWebIds.has(app.id)}
          isFavorite={favoriteIds?.has(app.id) ?? false}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
