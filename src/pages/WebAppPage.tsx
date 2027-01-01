import { useEffect } from 'react'
import { ArrowLeft, ArrowUpRight, Clock, Download } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppHeader } from '../components/app/AppHeader'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { Loading } from '../components/ui/Loading'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import { useLanguage } from '../hooks/useLanguage'
import { getAppById, getWebLaunchHref } from '../services/appRegistry'

export function WebAppPage() {
  const { appId = '' } = useParams()
  const { t } = useLanguage()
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
      <PageContainer subpage title={t.titles.webUnavailable} robots="noindex, nofollow">
        <Link to={app ? `/verify/${app.id}` : '/'} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{app ? t.actions.backToApp(app.name) : t.actions.backToDirectory}</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <span className="eyebrow">{t.webApp.eyebrow}</span>
            <h1>{t.webApp.unavailableTitle}</h1>
            <p>
              {app?.available
                ? t.webApp.unavailableNativeBody(app.name)
                : t.webApp.unavailableGenericBody}
            </p>
            {hasDownloads && app ? (
              <Button kind="link" to={`/app/${app.id}/install`} variant="primary">
                <Download size={16} aria-hidden="true" />
                <span>{t.actions.download}</span>
              </Button>
            ) : (
              <Button kind="link" to="/" variant="primary">
                {t.actions.backToDirectory}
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
      <PageContainer subpage title={t.titles.launching(app.name)}>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <AppHeader app={app} eyebrow={t.webApp.eyebrow} webInfo={webInfo} />
            <Loading
              label={
                webInfo?.status === 'live'
                  ? t.webApp.openingLabel(app.name)
                  : t.webApp.checkingLabel(app.name)
              }
            />
            {webInfo?.status === 'live' && (
              <div className="action-stack">
                <Button kind="anchor" href={launchHref} variant="primary">
                  <span>{t.actions.open}</span>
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
    <PageContainer subpage title={t.titles.webStatus(app.name)}>
      <Link to={`/verify/${app.id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{t.actions.backToApp(app.name)}</span>
      </Link>

      <div className="subpage-layout">
        <section className="panel-card">
          <AppHeader
            app={app}
            eyebrow={t.webApp.eyebrow}
            subtitle={t.webApp.pendingSubtitle(app.name, app.id)}
            webInfo={webInfo}
          />

          <div className="notice-box is-pending">
            <Clock size={17} aria-hidden="true" />
            <span>{t.webApp.pendingNotice(app.id)}</span>
          </div>

          <div className="action-stack">
            {hasDownloads && (
              <Button kind="link" to={`/app/${app.id}/install`} variant="primary">
                <Download size={16} aria-hidden="true" />
                <span>{t.actions.download}</span>
              </Button>
            )}
            <Button kind="link" to="/" variant="secondary">
              <span>{t.actions.returnToDirectory}</span>
            </Button>
          </div>
        </section>
        <EcosystemSidebar currentApp={app} webStatus={webInfo.status} mode="verify" />
      </div>
    </PageContainer>
  )
}
