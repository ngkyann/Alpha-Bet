import { useEffect, useMemo, useRef } from 'react'
import { CheckCircle2, Clock, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useWebBuildInfo } from '../../hooks/useAppLiveInfo'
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

export function AppQuickSheet({ app, onClose }: AppQuickSheetProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const webInfo = useWebBuildInfo(app ?? undefined)
  const device = useMemo(() => detectDeviceContext(), [])

  useEffect(() => {
    if (!app) return

    const previousFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      previousFocused?.focus?.()
    }
  }, [app, onClose])

  if (!app) return null

  const hasWeb = app.platforms.includes('web')
  const isWebLive = webInfo?.status === 'live'
  const isCheckingWeb = hasWeb && webInfo === null

  return (
    <div
      className="sheet-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        className="quick-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${app.name} application details`}
      >
        <div className="sheet-handle-wrap" aria-hidden="true">
          <span className="sheet-handle" />
        </div>

        <div className="sheet-top-bar">
          <span className="sheet-index">
            {formatOrder(app.order)} / 24 · {app.symbol} {app.lowercase}
          </span>
          <IconButton
            label="Close details"
            className="sheet-close-btn"
            onClick={onClose}
            ref={closeBtnRef}
          >
            <X size={18} />
          </IconButton>
        </div>

        <AppHeader
          app={app}
          eyebrow={app.available ? 'APPLICATION' : 'ROADMAP SLOT'}
          webInfo={webInfo}
          compact
        />

        {app.available ? (
          <>
            <dl className="info-list">
              <div>
                <dt>Version</dt>
                <dd>{webInfo?.version ?? app.version ?? '1.0.0'}</dd>
              </div>
              <div>
                <dt>Platforms</dt>
                <dd>{app.platforms.map(getPlatformLabel).join(' · ')}</dd>
              </div>
              {hasWeb && (
                <div>
                  <dt>Web Runtime</dt>
                  <dd className={isWebLive ? 'text-live' : 'text-muted'}>
                    {isCheckingWeb ? (
                      'Checking build...'
                    ) : isWebLive ? (
                      <span className="inline-status">
                        <CheckCircle2 size={14} aria-hidden="true" />
                        Live & ready
                      </span>
                    ) : (
                      <span className="inline-status">
                        <Clock size={14} aria-hidden="true" />
                        Pending build
                      </span>
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt>Recommended</dt>
                <dd>{getRecommendedTarget(app, device)}</dd>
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
            <p className="sheet-coming-copy">
              <strong>{app.name}</strong> has not been released yet. All 24 Greek alphabet slots are
              mapped in the directory so upcoming tools drop right into place as they launch.
            </p>
            <div className="sheet-secondary-row">
              <Button variant="primary" onClick={onClose}>
                Done
              </Button>
              <Link to={`/verify/${app.id}`} className="btn btn-secondary" onClick={onClose}>
                Info page
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
