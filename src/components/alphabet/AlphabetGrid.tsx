import type { GreekApp } from '../../types/app'
import { AlphabetItem } from './AlphabetItem'

interface AlphabetGridProps {
  apps: readonly GreekApp[]
  liveWebIds: ReadonlySet<string>
  query: string
  onSelect: (app: GreekApp) => void
  onReset: () => void
}

export function AlphabetGrid({
  apps,
  liveWebIds,
  query,
  onSelect,
  onReset,
}: AlphabetGridProps) {
  if (apps.length === 0) {
    return (
      <div className="empty-state">
        <p>
          {query
            ? `No applications matched “${query}”.`
            : 'No applications match the selected filter.'}
        </p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset}>
          Reset filters
        </button>
      </div>
    )
  }

  return (
    <div className="alphabet-grid">
      {apps.map((app) => (
        <AlphabetItem
          key={app.id}
          app={app}
          isWebLive={liveWebIds.has(app.id)}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
