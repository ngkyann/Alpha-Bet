import type { CSSProperties } from 'react'
import { Star } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { formatOrder, getPlatformLabel } from '../../services/appRegistry'
import type { GreekApp } from '../../types/app'

interface AlphabetItemProps {
  app: GreekApp
  index?: number
  isWebLive?: boolean
  isFavorite?: boolean
  onSelect: (app: GreekApp) => void
}

export function AlphabetItem({
  app,
  index = 0,
  isWebLive = false,
  isFavorite = false,
  onSelect,
}: AlphabetItemProps) {
  const { t } = useLanguage()
  const statusLabel = !app.available
    ? t.status.comingSoon
    : isWebLive
      ? t.status.webLive
      : app.platforms.map(getPlatformLabel).join(' · ')

  const style = { '--item-index': index } as CSSProperties

  return (
    <button
      type="button"
      style={style}
      className={`alphabet-item ${app.available ? 'is-available' : 'is-unavailable'} ${
        isWebLive ? 'is-live' : ''
      } ${isFavorite ? 'is-favorite' : ''}`}
      onClick={() => onSelect(app)}
      aria-label={`${app.name} (${app.symbol}) — ${statusLabel}${isFavorite ? ` · ${t.favorites.saved}` : ''}`}
    >
      <span className="tile-top">
        <span className="tile-index">{formatOrder(app.order)}</span>
        <span className="tile-indicators" aria-hidden="true">
          {isFavorite && <Star size={11} fill="currentColor" className="tile-fav-star" />}
          <span
            className={`tile-dot ${isWebLive ? 'is-live' : app.available ? 'is-ready' : ''}`}
          />
        </span>
      </span>

      <span className="greek-letter" aria-hidden="true">
        {app.symbol}
      </span>

      <span className="letter-name">{app.name}</span>

      <span className="availability">
        {!app.available
          ? t.status.comingSoon
          : isWebLive
            ? t.status.webLive
            : app.platforms.length === 1 && app.platforms[0] === 'android'
              ? t.status.androidApk
              : app.platforms.map(getPlatformLabel).join(' · ')}
      </span>
    </button>
  )
}
