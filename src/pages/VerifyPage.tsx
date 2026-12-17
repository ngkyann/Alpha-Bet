import { useMemo } from 'react'
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock, Download, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppHeader } from '../components/app/AppHeader'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import {
  detectDeviceContext,
  getAppById,
  getPlatformLabel,
  getWebLaunchHref,
} from '../services/appRegistry'

export function VerifyPage() {
  const { appId = '' } = useParams()
  const app = getAppById(appId)
  const webInfo = useWebBuildInfo(app)
  const device = useMemo(() => detectDeviceContext(), [])

  if (!app) {
    return (
      <PageContainer narrow title="Application not found — Alpha-Bet">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
        <section className="panel-card message-panel">
          <span className="eyebrow">NOT FOUND</span>
          <h1>Application not found</h1>
          <p>No entry in the Alpha-Bet directory matches “{appId}”.</p>
          <Button kind="link" to="/" variant="primary">
            Return to directory
          </Button>
        </section>
      </PageContainer>
    )
  }

  if (!app.available) {
    return (
      <PageContainer narrow title={`${app.name} — Coming soon | Alpha-Bet`}>
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
        <section className="panel-card">
          <AppHeader app={app} eyebrow="ROADMAP SLOT" />
          <p className="panel-copy">
            This application has not been released yet. Return to the directory to explore currently
            available apps.
          </p>
          <div className="action-stack">
            <Button kind="link" to="/" variant="primary">
              Back to directory
            </Button>
          </div>
        </section>
      </PageContainer>
    )
  }

  const isWebLive = webInfo?.status === 'live'
  const isCheckingWeb = app.platforms.includes('web') && webInfo === null
  const hasDownloads = app.platforms.some((p) => p === 'android' || p === 'windows')
  const webHref = getWebLaunchHref(app.id)

  return (
    <PageContainer narrow title={`${app.name} — Verify | Alpha-Bet`}>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to directory</span>
      </Link>

      <section className="panel-card verify-layout">
        <AppHeader
          app={app}
          eyebrow="APPLICATION VERIFICATION"
          subtitle="Review platform availability and choose how you want to run this application."
          webInfo={webInfo}
        />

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
                'Checking web bundle...'
              ) : isWebLive ? (
                <span className="inline-status">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  Live & ready at /app/{app.id}/
                </span>
              ) : (
                <span className="inline-status">
                  <Clock size={14} aria-hidden="true" />
                  Build pending
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt>Recommended for this device</dt>
            <dd>{device.preferredLabel}</dd>
          </div>
        </dl>

        <div className="action-stack">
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
            app.platforms.includes('web') && (
              <Button kind="link" to={`/app/${app.id}/`} variant="secondary">
                <span>Check web mount status</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Button>
            )
          )}

          {hasDownloads && (
            <Button
              kind="link"
              to={`/app/${app.id}/install`}
              variant={isWebLive ? 'secondary' : 'primary'}
            >
              <Download size={17} aria-hidden="true" />
              <span>Download packages</span>
            </Button>
          )}
        </div>

        <p className="fine-print">
          Only officially registered builds appear here. You can return to the Alpha-Bet directory at
          any time.
        </p>
      </section>
    </PageContainer>
  )
}
