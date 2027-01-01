import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react'
import { useLanguage } from '../../hooks/useLanguage'
import { usePreferences } from '../../hooks/usePreferences'
import { formatOrder, getAppDescription, getPlatformLabel } from '../../services/appRegistry'
import type { GreekApp, WebBuildInfo } from '../../types/app'
import { AppActionBar } from './AppActionBar'
import { AppStatus } from './AppStatus'
import { FavoriteButton } from './FavoriteButton'

interface SpotlightCardProps {
  app: GreekApp
  index: number
  webInfo?: WebBuildInfo
  onRecordRecent: (appId: string) => void
}

const MAX_TILT_DEG = 4.5

export function SpotlightCard({
  app,
  index,
  webInfo,
  onRecordRecent,
}: SpotlightCardProps) {
  const { t, lang } = useLanguage()
  const { tiltEnabled, reducedMotion } = usePreferences()
  const cardRef = useRef<HTMLElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const isWebLive = webInfo?.status === 'live'
  const description = (lang === 'en' ? webInfo?.description : undefined) ?? getAppDescription(app, t)

  useEffect(() => {
    if (tiltEnabled && !reducedMotion) return
    const el = cardRef.current
    if (!el) return
    rectRef.current = null
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.dataset.tilting = 'false'
  }, [reducedMotion, tiltEnabled])

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (!tiltEnabled || reducedMotion || event.pointerType !== 'mouse') return
    rectRef.current = cardRef.current?.getBoundingClientRect() ?? null
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!tiltEnabled || reducedMotion || event.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = cardRef.current
    if (!el) return

    const rect = rectRef.current ?? el.getBoundingClientRect()
    rectRef.current = rect
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const px = x / Math.max(rect.width, 1)
    const py = y / Math.max(rect.height, 1)

    const tiltY = (px - 0.5) * 2 * MAX_TILT_DEG
    const tiltX = (0.5 - py) * 2 * MAX_TILT_DEG

    el.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`)
    el.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`)
    el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`)
    el.dataset.tilting = 'true'
  }

  const handlePointerLeave = () => {
    rectRef.current = null
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.dataset.tilting = 'false'
  }

  return (
    <article
      ref={cardRef}
      style={{ '--item-index': index } as CSSProperties}
      className={`spotlight-card tilt-card ${isWebLive ? 'is-live' : ''}`}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="tilt-glare" aria-hidden="true" />
      <div className="spotlight-header-row">
        <div className="spotlight-identity">
          <div className="app-emblem is-available is-sm" aria-hidden="true">
            <span className="app-emblem-glyph">{app.symbol}</span>
            <span className="app-emblem-index">{formatOrder(app.order)}</span>
          </div>
          <div>
            <div className="spotlight-title-row">
              <h3>{app.name}</h3>
              <span className="version-tag">
                v{webInfo?.version ?? app.version ?? '1.0.0'}
              </span>
            </div>
            <AppStatus
              available={app.available}
              platforms={app.platforms}
              webStatus={webInfo?.status ?? null}
              compact
            />
          </div>
        </div>

        <div className="spotlight-top-right">
          <div className="spotlight-platforms" aria-label={t.labels.supportedPlatformsAria}>
            {app.platforms.map((platform) => (
              <span key={platform} className="platform-pill">
                {getPlatformLabel(platform)}
              </span>
            ))}
          </div>
          <FavoriteButton app={app} size="sm" />
        </div>
      </div>

      <p className="spotlight-desc">{description}</p>

      <AppActionBar
        app={app}
        webStatus={webInfo?.status ?? null}
        size="sm"
        onRecordRecent={onRecordRecent}
      />
    </article>
  )
}
