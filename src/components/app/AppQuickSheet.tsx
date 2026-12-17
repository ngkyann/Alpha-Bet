import { useEffect, useMemo, useRef } from 'react'
import { ArrowUpRight, CheckCircle2, Clock, Download, ExternalLink, Info, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useWebBuildInfo } from '../../hooks/useAppLiveInfo'
import {
  detectDeviceContext,
  formatOrder,
  getPlatformLabel,
  getWebLaunchHref,
} from '../../services/appRegistry'
import type { GreekApp } from '../../types/app'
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

  const isWebLive = webInfo?.status === 'live'
  const isCheckingWeb = app.available && app.platforms.includes('web') && webInfo === null
  const hasDownloads = app.platforms.some((p) => p === 'android' || p === 'windows')
  const webHref = getWebLaunchHref(app.id)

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
              <div>
                <dt>Web Runtime</dt>
                <dd className={isWebLive ? 'text-live' : 'text-muted'}>
                  {isCheckingWeb ? (
                    'Checking build...'
                  ) : isWebLive ? (
                    <span className="inline-status">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      Mounted & ready
                    </span>
                  ) : (
                    <span className="inline-status">
                      <Clock size={14} aria-hidden="true" />
                      Pending deployment
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Best for this device</dt>
                <dd>{device.preferredLabel}</dd>
              </div>
            </dl>

            <div className="sheet-actions">
              {isWebLive ? (
                <div className="launch-split">
                  <Button kind="anchor" href={webHref} variant="primary" className="launch-main">
                    <span>Open {app.name}</span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Button>
                  <a
                    href={webHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-icon-only"
                    aria-label={`Open ${app.name} in new tab`}
                    title="Open in new tab"
                  >
                    <ExternalLink size={17} />
                  </a>
                </div>
              ) : (
                <Button kind="link" to={`/verify/${app.id}`} variant="primary" onClick={onClose}>
                  <span>Open verification page</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Button>
              )}

              <div className="sheet-secondary-row">
                {hasDownloads && (
                  <Button
                    kind="link"
                    to={`/app/${app.id}/install`}
                    variant="secondary"
                    onClick={onClose}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>Downloads</span>
                  </Button>
                )}
                <Button kind="link" to={`/verify/${app.id}`} variant="secondary" onClick={onClose}>
                  <Info size={16} aria-hidden="true" />
                  <span>Details</span>
                </Button>
              </div>
            </div>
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
                Open permalink
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
