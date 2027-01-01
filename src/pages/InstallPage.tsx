import { useMemo } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppHeader } from '../components/app/AppHeader'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { FavoriteButton } from '../components/app/FavoriteButton'
import { PlatformCard } from '../components/app/PlatformCard'
import { ReleaseNotesCard } from '../components/app/ReleaseNotesCard'
import { ShareActionButton } from '../components/app/ShareActionButton'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import { useGitHubRelease } from '../hooks/useGitHubRelease'
import { useLanguage } from '../hooks/useLanguage'
import { detectDeviceContext, getAppById, getWebLaunchHref } from '../services/appRegistry'
import type { DownloadPlatform } from '../types/app'

export function InstallPage() {
  const { appId = '' } = useParams()
  const { t } = useLanguage()
  const app = getAppById(appId)
  const webInfo = useWebBuildInfo(app)
  const { release, loading: releaseLoading } = useGitHubRelease(app?.available ? app.repository : undefined)
  const device = useMemo(() => detectDeviceContext(), [])

  if (!app || !app.available) {
    return (
      <PageContainer subpage title={t.titles.downloadsUnavailable} robots="noindex, nofollow">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.actions.backToDirectory}</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <span className="eyebrow">{t.install.eyebrow}</span>
            <h1>{t.install.unavailableTitle}</h1>
            <p>{t.install.unavailableBody}</p>
            <Button kind="link" to="/" variant="primary">
              {t.actions.backToDirectory}
            </Button>
          </section>
          <EcosystemSidebar mode="directory" />
        </div>
      </PageContainer>
    )
  }

  const downloadablePlatforms = app.platforms.filter(
    (platform): platform is DownloadPlatform => platform === 'android' || platform === 'windows',
  )
  const displayVersion = release?.version ?? webInfo?.version ?? app.version ?? '1.0.0'

  return (
    <PageContainer
      subpage
      title={t.titles.install(app.name)}
      description={`${app.name} — ${t.install.subtitle(displayVersion)}`}
    >
      <div className="subpage-top-row">
        <Link to={`/verify/${app.id}`} className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.actions.backToApp(app.name)}</span>
        </Link>
        <div className="subpage-top-actions">
          <FavoriteButton app={app} size="sm" showLabel />
          <ShareActionButton title={`${app.name} — Alpha-Bet`} />
        </div>
      </div>

      <div className="subpage-layout">
        <section className="panel-card">
          <AppHeader
            app={app}
            eyebrow={t.install.eyebrow}
            subtitle={t.install.subtitle(displayVersion)}
            webInfo={webInfo}
          />

          <div className="download-list">
            {downloadablePlatforms.length > 0 ? (
              downloadablePlatforms.map((platform) => (
                <PlatformCard
                  key={platform}
                  app={app}
                  platform={platform}
                  deviceOs={device.os}
                  release={release}
                />
              ))
            ) : (
              <p className="panel-copy">{t.install.noPackages(app.name)}</p>
            )}
          </div>

          {webInfo?.status === 'live' && (
            <div className="web-fallback-banner">
              <div>
                <strong>{t.install.webBannerTitle}</strong>
                <span>{t.install.webBannerCopy}</span>
              </div>
              <Button kind="anchor" href={getWebLaunchHref(app.id)} variant="primary" className="btn-sm">
                <span>{t.actions.open}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Button>
            </div>
          )}

          <ReleaseNotesCard
            release={release}
            loading={releaseLoading}
            repositoryUrl={app.repository}
          />

          <p className="fine-print">
            {app.repository ? (
              <>
                {t.install.finePrintPrefix}
                <a
                  href={`${app.repository}/releases`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.labels.githubReleases}
                </a>
                .
              </>
            ) : (
              t.install.finePrintFallback
            )}
          </p>
        </section>

        <EcosystemSidebar currentApp={app} webStatus={webInfo?.status ?? null} mode="install" />
      </div>
    </PageContainer>
  )
}
