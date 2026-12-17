import { useEffect } from 'react'
import { ArrowLeft, ArrowUpRight, Clock, Download } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppHeader } from '../components/app/AppHeader'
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
    return (
      <PageContainer narrow title="Web version unavailable — Alpha-Bet">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
        <section className="panel-card message-panel">
          <span className="eyebrow">WEB APPLICATION</span>
          <h1>Web version unavailable</h1>
          <p>This application does not currently provide a web runtime.</p>
          <Button kind="link" to="/" variant="primary">
            Back to directory
          </Button>
        </section>
      </PageContainer>
    )
  }

  if (webInfo === null || webInfo.status === 'live') {
    return (
      <PageContainer narrow title={`Launching ${app.name} — Alpha-Bet`}>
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
                <span>Launch {app.name} now</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Button>
            </div>
          )}
        </section>
      </PageContainer>
    )
  }

  const hasDownloads = app.platforms.some((p) => p === 'android' || p === 'windows')

  return (
    <PageContainer narrow title={`${app.name} Web Status — Alpha-Bet`}>
      <Link to={`/verify/${app.id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to {app.name}</span>
      </Link>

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
              <span>View native downloads</span>
            </Button>
          )}
          <Button kind="link" to="/" variant="secondary">
            <span>Return to directory</span>
          </Button>
        </div>
      </section>
    </PageContainer>
  )
}
