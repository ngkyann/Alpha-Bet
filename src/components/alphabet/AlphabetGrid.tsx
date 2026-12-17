import { useLanguage } from '../../hooks/useLanguage'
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
  const { t } = useLanguage()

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
    <div className="alphabet-grid">
      {apps.map((app, index) => (
        <AlphabetItem
          key={app.id}
          app={app}
          index={index}
          isWebLive={liveWebIds.has(app.id)}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
