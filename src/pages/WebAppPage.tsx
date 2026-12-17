import { useEffect } from 'react'
import { ArrowLeft, ArrowUpRight, Clock, Download } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppHeader } from '../components/app/AppHeader'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { Loading } from '../components/ui/Loading'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import { getAppById, getWebLaunchHref } from '../services/appRegistry'

export function WebAppPage() {
  const { appId = '' } = useParams()
  const app = getAppById(appId)
  const webInfo = useWebBuildInfo(app)
  const launchHref = app ? getWebLaunchHref(app.id) : '/'

  useEffect(() => {
    if (app && webInfo?.status === 'live') {
      window.location.replace(launchHref)
    }
  }, [app, launchHref, webInfo])

  if (!app || !app.available || !app.platforms.includes('web')) {
    const hasDownloads = Boolean(
      app?.available && app.platforms.some((p) => p === 'android' || p === 'windows'),
    )
    return (
      <PageContainer subpage title="Web version unavailable — Alpha-Bet">
        <Link to={app ? `/verify/${app.id}` : '/'} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{app ? `Back to ${app.name}` : 'Back to directory'}</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <span className="eyebrow">WEB APPLICATION</span>
            <h1>Web version unavailable</h1>
            <p>
              {app?.available
                ? `${app.name} currently ships as a native package without a web runtime.`
                : 'This application does not currently provide a web runtime.'}
            </p>
            {hasDownloads && app ? (
              <Button kind="link" to={`/app/${app.id}/install`} variant="primary">
                <Download size={16} aria-hidden="true" />
                <span>Download</span>
              </Button>
            ) : (
              <Button kind="link" to="/" variant="primary">
                Back to directory
              </Button>
            )}
          </section>
          <EcosystemSidebar currentApp={app} mode="verify" />
        </div>
      </PageContainer>
    )
  }

  if (webInfo === null || webInfo.status === 'live') {
    return (
      <PageContainer subpage title={`Launching ${app.name} — Alpha-Bet`}>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <AppHeader app={app} eyebrow="WEB APPLICATION" webInfo={webInfo} />
            <Loading
              label={
                webInfo?.status === 'live'
                  ? `Opening ${app.name} web workspace...`
                  : `Checking ${app.name} web bundle...`
              }
            />
            {webInfo?.status === 'live' && (
              <div className="action-stack">
                <Button kind="anchor" href={launchHref} variant="primary">
                  <span>Open</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Button>
              </div>
            )}
          </section>
          <EcosystemSidebar currentApp={app} webStatus={webInfo?.status ?? null} mode="verify" />
        </div>
      </PageContainer>
    )
  }

  const hasDownloads = app.platforms.some((p) => p === 'android' || p === 'windows')

  return (
    <PageContainer subpage title={`${app.name} Web Status — Alpha-Bet`}>
      <Link to={`/verify/${app.id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to {app.name}</span>
      </Link>

      <div className="subpage-layout">
        <section className="panel-card">
          <AppHeader
            app={app}
            eyebrow="WEB APPLICATION"
            subtitle={`The web build for ${app.name} has not been published to /app/${app.id}/ yet.`}
            webInfo={webInfo}
          />

          <div className="notice-box is-pending">
            <Clock size={17} aria-hidden="true" />
            <span>Route /app/{app.id}/ is reserved and waiting for the web build artifacts.</span>
          </div>

          <div className="action-stack">
            {hasDownloads && (
              <Button kind="link" to={`/app/${app.id}/install`} variant="primary">
                <Download size={16} aria-hidden="true" />
                <span>Download</span>
              </Button>
            )}
            <Button kind="link" to="/" variant="secondary">
              <span>Return to directory</span>
            </Button>
          </div>
        </section>
        <EcosystemSidebar currentApp={app} webStatus={webInfo.status} mode="verify" />
      </div>
    </PageContainer>
  )
}
