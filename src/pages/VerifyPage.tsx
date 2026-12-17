import { useMemo } from 'react'
import { ArrowLeft, CheckCircle2, Clock, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppActionBar } from '../components/app/AppActionBar'
import { AppHeader } from '../components/app/AppHeader'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import {
  detectDeviceContext,
  getAppById,
  getPlatformLabel,
  getRecommendedTarget,
} from '../services/appRegistry'

export function VerifyPage() {
  const { appId = '' } = useParams()
  const app = getAppById(appId)
  const webInfo = useWebBuildInfo(app)
  const device = useMemo(() => detectDeviceContext(), [])

  if (!app) {
    return (
      <PageContainer subpage title="Application not found — Alpha-Bet">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <span className="eyebrow">NOT FOUND</span>
            <h1>Application not found</h1>
            <p>No entry in the Alpha-Bet directory matches “{appId}”.</p>
            <Button kind="link" to="/" variant="primary">
              Return to directory
            </Button>
          </section>
          <EcosystemSidebar mode="directory" />
        </div>
      </PageContainer>
    )
  }

  if (!app.available) {
    return (
      <PageContainer subpage title={`${app.name} — Coming soon | Alpha-Bet`}>
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card">
            <AppHeader app={app} eyebrow="ROADMAP SLOT" />
            <p className="panel-copy">
              This application has not been released yet. Explore active applications in the panel
              beside or return to the full directory.
            </p>
            <div className="action-stack">
              <Button kind="link" to="/" variant="primary">
                Back to directory
              </Button>
            </div>
          </section>
          <EcosystemSidebar mode="directory" />
        </div>
      </PageContainer>
    )
  }

  const hasWeb = app.platforms.includes('web')
  const isWebLive = webInfo?.status === 'live'
  const isCheckingWeb = hasWeb && webInfo === null

  return (
    <PageContainer subpage title={`${app.name} — Info | Alpha-Bet`}>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to directory</span>
      </Link>

      <div className="subpage-layout">
        <section className="panel-card verify-layout">
          <AppHeader
            app={app}
            eyebrow="APPLICATION INFO"
            subtitle="Review supported platforms and launch or download this application."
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
                {!hasWeb ? (
                  'Not available'
                ) : isCheckingWeb ? (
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
              <dt>Recommended</dt>
              <dd>{getRecommendedTarget(app, device)}</dd>
            </div>
            {app.repository && (
              <div>
                <dt>Releases</dt>
                <dd>
                  <a
                    href={`${app.repository}/releases`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-status"
                  >
                    <span>GitHub Releases</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
          </dl>

          <AppActionBar
            app={app}
            webStatus={webInfo?.status ?? null}
            showInfoButton={false}
            size="md"
          />

          <p className="fine-print">
            Only officially registered builds appear here. You can return to the Alpha-Bet
            directory at any time.
          </p>
        </section>

        <EcosystemSidebar currentApp={app} webStatus={webInfo?.status ?? null} mode="verify" />
      </div>
    </PageContainer>
  )
}
