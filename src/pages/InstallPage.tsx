import { useMemo } from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppHeader } from '../components/app/AppHeader'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PlatformCard } from '../components/app/PlatformCard'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import { detectDeviceContext, getAppById, getWebLaunchHref } from '../services/appRegistry'
import type { DownloadPlatform } from '../types/app'

export function InstallPage() {
  const { appId = '' } = useParams()
  const app = getAppById(appId)
  const webInfo = useWebBuildInfo(app)
  const device = useMemo(() => detectDeviceContext(), [])

  if (!app || !app.available) {
    return (
      <PageContainer subpage title="Downloads unavailable — Alpha-Bet">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to directory</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <span className="eyebrow">DOWNLOAD CENTER</span>
            <h1>Downloads unavailable</h1>
            <p>No downloadable packages are published for this entry yet.</p>
            <Button kind="link" to="/" variant="primary">
              Back to directory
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

  return (
    <PageContainer subpage title={`${app.name} Downloads — Alpha-Bet`}>
      <Link to={`/verify/${app.id}`} className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to {app.name}</span>
      </Link>

      <div className="subpage-layout">
        <section className="panel-card">
          <AppHeader
            app={app}
            eyebrow="DOWNLOAD CENTER"
            subtitle={`Release v${webInfo?.version ?? app.version ?? '1.0.0'} · Official installers & packages`}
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
                />
              ))
            ) : (
              <p className="panel-copy">
                No native desktop or mobile packages are configured for {app.name}.
              </p>
            )}
          </div>

          {webInfo?.status === 'live' && (
            <div className="web-fallback-banner">
              <div>
                <strong>Run immediately in your browser</strong>
                <span>No installation needed — the web build is live.</span>
              </div>
              <Button kind="anchor" href={getWebLaunchHref(app.id)} variant="primary" className="btn-sm">
                <span>Open</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Button>
            </div>
          )}

          <p className="fine-print">
            {app.repository ? (
              <>
                Official installers and packages are served directly from{' '}
                <a
                  href={`${app.repository}/releases`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Releases
                </a>
                .
              </>
            ) : (
              'Download links automatically activate as soon as release packages are attached to the release directory.'
            )}
          </p>
        </section>

        <EcosystemSidebar currentApp={app} webStatus={webInfo?.status ?? null} mode="install" />
      </div>
    </PageContainer>
  )
}
