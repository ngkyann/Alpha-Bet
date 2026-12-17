import { formatOrder, getPlatformLabel } from '../../services/appRegistry'
import type { GreekApp } from '../../types/app'

interface AlphabetItemProps {
  app: GreekApp
  isWebLive?: boolean
  onSelect: (app: GreekApp) => void
}

export function AlphabetItem({ app, isWebLive = false, onSelect }: AlphabetItemProps) {
  const statusLabel = !app.available
    ? 'Coming soon'
    : isWebLive
      ? 'Web live'
      : app.platforms.map(getPlatformLabel).join(' · ')

  return (
    <button
      type="button"
      className={`alphabet-item ${app.available ? 'is-available' : 'is-unavailable'} ${
        isWebLive ? 'is-live' : ''
      }`}
      onClick={() => onSelect(app)}
      aria-label={`${app.name} (${app.symbol}) — ${statusLabel}`}
    >
      <span className="tile-top">
        <span className="tile-index">{formatOrder(app.order)}</span>
        <span
          className={`tile-dot ${isWebLive ? 'is-live' : app.available ? 'is-ready' : ''}`}
          aria-hidden="true"
        />
      </span>

      <span className="greek-letter" aria-hidden="true">
        {app.symbol}
      </span>

      <span className="letter-name">{app.name}</span>

      <span className="availability">
        {!app.available
          ? 'Coming soon'
          : isWebLive
            ? 'Web Live'
            : app.platforms.length === 1 && app.platforms[0] === 'android'
              ? 'Android APK'
              : app.platforms.map(getPlatformLabel).join(' · ')}
      </span>
    </button>
  )
}
