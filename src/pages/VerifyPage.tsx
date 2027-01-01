import { useMemo } from 'react'
import { ArrowLeft, CheckCircle2, Clock, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { AppActionBar } from '../components/app/AppActionBar'
import { AppHeader } from '../components/app/AppHeader'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { FavoriteButton } from '../components/app/FavoriteButton'
import { ReleaseNotesCard } from '../components/app/ReleaseNotesCard'
import { ShareActionButton } from '../components/app/ShareActionButton'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { GREEK_TRIVIA } from '../data/greekTrivia'
import { useWebBuildInfo } from '../hooks/useAppLiveInfo'
import { useGitHubRelease } from '../hooks/useGitHubRelease'
import { useLanguage } from '../hooks/useLanguage'
import {
  detectDeviceContext,
  getAppById,
  getAppDescription,
  getPlatformLabel,
  getRecommendedTarget,
} from '../services/appRegistry'

export function VerifyPage() {
  const { appId = '' } = useParams()
  const { t, lang } = useLanguage()
  const app = getAppById(appId)
  const webInfo = useWebBuildInfo(app)
  const { release, loading: releaseLoading } = useGitHubRelease(app?.available ? app.repository : undefined)
  const device = useMemo(() => detectDeviceContext(), [])

  if (!app) {
    return (
      <PageContainer subpage title={t.titles.appNotFound} robots="noindex, nofollow">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.actions.backToDirectory}</span>
        </Link>
        <div className="subpage-layout">
          <section className="panel-card message-panel">
            <span className="eyebrow">{t.verify.notFoundEyebrow}</span>
            <h1>{t.verify.notFoundTitle}</h1>
            <p>{t.verify.notFoundBody(appId)}</p>
            <Button kind="link" to="/" variant="primary">
              {t.actions.returnToDirectory}
            </Button>
          </section>
          <EcosystemSidebar mode="directory" />
        </div>
      </PageContainer>
    )
  }

  if (!app.available) {
    const trivia = GREEK_TRIVIA[app.id]
    return (
      <PageContainer subpage title={t.titles.appComingSoon(app.name)}>
        <div className="subpage-top-row">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>{t.actions.backToDirectory}</span>
          </Link>
          <FavoriteButton app={app} size="sm" showLabel />
        </div>
        <div className="subpage-layout">
          <section className="panel-card">
            <AppHeader app={app} eyebrow={t.sheet.roadmapEyebrow} />
            <p className="panel-copy">{t.verify.comingSoonBody}</p>
            {trivia && (
              <div className="trivia-card">
                <span className="eyebrow">{t.trivia.eyebrow}</span>
                <div className="trivia-heading">
                  <strong>
                    {app.symbol} {app.lowercase}
                  </strong>
                  <span>
                    {t.trivia.pronunciation}: {trivia.greekName} ({trivia.transliteration})
                  </span>
                </div>
                <p>{lang === 'vi' ? trivia.viNote : trivia.enNote}</p>
              </div>
            )}
            <div className="action-stack">
              <Button kind="link" to="/" variant="primary">
                {t.actions.backToDirectory}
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
  const displayVersion = release?.version ?? webInfo?.version ?? app.version ?? '1.0.0'

  return (
    <PageContainer
      subpage
      title={t.titles.verify(app.name)}
      description={`${app.name} — ${getAppDescription(app, t)}`}
    >
      <div className="subpage-top-row">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t.actions.backToDirectory}</span>
        </Link>
        <div className="subpage-top-actions">
          <FavoriteButton app={app} size="sm" showLabel />
          <ShareActionButton title={`${app.name} — Alpha-Bet`} />
        </div>
      </div>

      <div className="subpage-layout">
        <section className="panel-card verify-layout">
          <AppHeader
            app={app}
            eyebrow={t.verify.infoEyebrow}
            subtitle={t.verify.infoSubtitle}
            webInfo={webInfo}
          />

          <dl className="info-list">
            <div>
              <dt>{t.labels.version}</dt>
              <dd>{displayVersion}</dd>
            </div>
            <div>
              <dt>{t.labels.platforms}</dt>
              <dd>{app.platforms.map(getPlatformLabel).join(' · ')}</dd>
            </div>
            <div>
              <dt>{t.labels.webRuntime}</dt>
              <dd className={isWebLive ? 'text-live' : 'text-muted'}>
                {!hasWeb ? (
                  t.status.notAvailable
                ) : isCheckingWeb ? (
                  t.verify.checkingBundle
                ) : isWebLive ? (
                  <span className="inline-status">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    {t.status.liveAndReadyAt(app.id)}
                  </span>
                ) : (
                  <span className="inline-status">
                    <Clock size={14} aria-hidden="true" />
                    {t.status.pendingBuild}
                  </span>
                )}
              </dd>
            </div>
            <div>
              <dt>{t.labels.recommended}</dt>
              <dd>{getRecommendedTarget(app, device, t)}</dd>
            </div>
            {app.repository && (
              <div>
                <dt>{t.labels.releases}</dt>
                <dd>
                  <a
                    href={`${app.repository}/releases`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-status"
                  >
                    <span>{t.labels.githubReleases}</span>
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

          <ReleaseNotesCard
            release={release}
            loading={releaseLoading}
            repositoryUrl={app.repository}
          />

          <p className="fine-print">{t.verify.finePrint}</p>
        </section>

        <EcosystemSidebar currentApp={app} webStatus={webInfo?.status ?? null} mode="verify" />
      </div>
    </PageContainer>
  )
}
