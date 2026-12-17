import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Clock, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useWebBuildInfo } from '../../hooks/useAppLiveInfo'
import { useLanguage } from '../../hooks/useLanguage'
import {
  detectDeviceContext,
  formatOrder,
  getPlatformLabel,
  getRecommendedTarget,
} from '../../services/appRegistry'
import type { GreekApp } from '../../types/app'
import { AppActionBar } from './AppActionBar'
import { AppHeader } from './AppHeader'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'

interface AppQuickSheetProps {
  app: GreekApp | null
  onClose: () => void
}

const EXIT_DURATION_MS = 220

export function AppQuickSheet({ app, onClose }: AppQuickSheetProps) {
  const { t } = useLanguage()
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const webInfo = useWebBuildInfo(app ?? undefined)
  const device = useMemo(() => detectDeviceContext(), [])

  const requestClose = useCallback(() => {
    if (isClosing) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      onClose()
      return
    }
    setIsClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      setIsClosing(false)
      onClose()
    }, EXIT_DURATION_MS)
  }, [isClosing, onClose])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!app) return

    const previousFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      previousFocused?.focus?.()
    }
  }, [app, requestClose])

  if (!app) return null

  const hasWeb = app.platforms.includes('web')
  const isWebLive = webInfo?.status === 'live'
  const isCheckingWeb = hasWeb && webInfo === null

  return (
    <div
      className={`sheet-backdrop ${isClosing ? 'is-closing' : 'is-open'}`}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          requestClose()
        }
      }}
    >
      <section
        className={`quick-sheet ${isClosing ? 'is-closing' : 'is-open'}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.sheet.appDetailsAria(app.name)}
      >
        <div className="sheet-handle-wrap" aria-hidden="true">
          <span className="sheet-handle" />
        </div>

        <div className="sheet-top-bar">
          <span className="sheet-index">
            {formatOrder(app.order)} / 24 · {app.symbol} {app.lowercase}
          </span>
          <IconButton
            label={t.sheet.closeDetails}
            className="sheet-close-btn"
            onClick={requestClose}
            ref={closeBtnRef}
          >
            <X size={18} />
          </IconButton>
        </div>

        <AppHeader
          app={app}
          eyebrow={app.available ? t.sheet.applicationEyebrow : t.sheet.roadmapEyebrow}
          webInfo={webInfo}
          compact
        />

        {app.available ? (
          <>
            <dl className="info-list">
              <div>
                <dt>{t.labels.version}</dt>
                <dd>{webInfo?.version ?? app.version ?? '1.0.0'}</dd>
              </div>
              <div>
                <dt>{t.labels.platforms}</dt>
                <dd>{app.platforms.map(getPlatformLabel).join(' · ')}</dd>
              </div>
              {hasWeb && (
                <div>
                  <dt>{t.labels.webRuntime}</dt>
                  <dd className={isWebLive ? 'text-live' : 'text-muted'}>
                    {isCheckingWeb ? (
                      t.status.checking
                    ) : isWebLive ? (
                      <span className="inline-status">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        {t.status.liveAndReady}
                      </span>
                    ) : (
                      <span className="inline-status">
                        <Clock size={14} aria-hidden="true" />
                        {t.status.pendingBuild}
                      </span>
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt>{t.labels.recommended}</dt>
                <dd>{getRecommendedTarget(app, device, t)}</dd>
              </div>
            </dl>

            <AppActionBar
              app={app}
              webStatus={webInfo?.status ?? null}
              size="md"
              onNavigate={onClose}
            />
          </>
        ) : (
          <div className="sheet-coming-soon">
            <p className="sheet-coming-copy">{t.sheet.comingSoonBody(app.name)}</p>
            <div className="sheet-secondary-row">
              <Button variant="primary" onClick={requestClose}>
                {t.actions.done}
              </Button>
              <Link to={`/verify/${app.id}`} className="btn btn-secondary" onClick={onClose}>
                {t.actions.infoPage}
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
