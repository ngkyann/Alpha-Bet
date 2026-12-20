import type { CSSProperties } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { getPlatformLabel } from '../../services/appRegistry'
import { triggerHaptic } from '../../services/haptics'
import type { GreekApp } from '../../types/app'
import { BrandLogo } from '../ui/BrandLogo'

interface AlphabetOrbitProps {
  apps: readonly GreekApp[]
  liveWebIds: ReadonlySet<string>
  query: string
  onSelect: (app: GreekApp) => void
  onReset: () => void
}

function getOrbitPosition(index: number, total: number, radiusPercent: number, startDeg = -90) {
  const safeTotal = Math.max(total, 1)
  const angleRad = ((startDeg + (360 / safeTotal) * index) * Math.PI) / 180
  return {
    left: `${(50 + radiusPercent * Math.cos(angleRad)).toFixed(3)}%`,
    top: `${(50 + radiusPercent * Math.sin(angleRad)).toFixed(3)}%`,
  }
}

export function AlphabetOrbit({
  apps,
  liveWebIds,
  query,
  onSelect,
  onReset,
}: AlphabetOrbitProps) {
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

  const innerApps = apps.filter((app) => app.available)
  const outerApps = apps.filter((app) => !app.available)

  return (
    <div className="orbit-wrap">
      <div className="orbit-stage" aria-label={t.directoryView.orbitCenterLabel}>
        <div className="orbit-ring orbit-ring-outer" aria-hidden="true" />
        <div className="orbit-ring orbit-ring-inner" aria-hidden="true" />

        <div className="orbit-core" aria-hidden="true">
          <div className="orbit-core-glow" />
          <BrandLogo className="orbit-core-logo" highRes />
        </div>

        <div className="orbit-layer orbit-layer-outer">
          {outerApps.map((app, index) => {
            const pos = getOrbitPosition(index, outerApps.length, 43.5, -90)
            const style = {
              left: pos.left,
              top: pos.top,
              '--item-index': index,
            } as CSSProperties

            return (
              <button
                key={app.id}
                type="button"
                style={style}
                className="orbit-node is-outer"
                onClick={() => {
                  triggerHaptic(6)
                  onSelect(app)
                }}
                aria-label={`${app.name} (${app.symbol}) — ${t.status.comingSoon}`}
                title={`${app.name} · ${t.status.comingSoon}`}
              >
                <span className="orbit-glyph" aria-hidden="true">
                  {app.symbol}
                </span>
              </button>
            )
          })}
        </div>

        <div className="orbit-layer orbit-layer-inner">
          {innerApps.map((app, index) => {
            const isWebLive = liveWebIds.has(app.id)
            const pos = getOrbitPosition(index, innerApps.length, 23.5, -35)
            const style = {
              left: pos.left,
              top: pos.top,
              '--item-index': index,
            } as CSSProperties
            const statusText = isWebLive
              ? t.status.webLive
              : app.platforms.map(getPlatformLabel).join(' · ')

            return (
              <button
                key={app.id}
                type="button"
                style={style}
                className={`orbit-node is-inner ${isWebLive ? 'is-live' : 'is-ready'}`}
                onClick={() => {
                  triggerHaptic(8)
                  onSelect(app)
                }}
                aria-label={`${app.name} (${app.symbol}) — ${statusText}`}
                title={`${app.name} · ${statusText}`}
              >
                <span className="orbit-glyph" aria-hidden="true">
                  {app.symbol}
                </span>
                <span className="orbit-label">{app.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="orbit-hint">{t.directoryView.orbitHint}</p>
    </div>
  )
}
