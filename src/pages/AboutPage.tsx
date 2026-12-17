import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { BrandLogo } from '../components/ui/BrandLogo'
import { Button } from '../components/ui/Button'
import { useLanguage } from '../hooks/useLanguage'
import { APPS, AVAILABLE_APPS, getWebLaunchHref } from '../services/appRegistry'

export function AboutPage() {
  const { t } = useLanguage()

  return (
    <PageContainer subpage title={t.titles.about}>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{t.actions.backToDirectory}</span>
      </Link>

      <div className="subpage-layout">
        <section className="panel-card about-card">
          <div className="about-header">
            <BrandLogo className="about-logo" highRes />
            <div>
              <span className="eyebrow">{t.about.eyebrow}</span>
              <h1 className="about-title">Alpha-Bet</h1>
            </div>
          </div>
          <p className="panel-copy">{t.about.body}</p>

          <dl className="info-list">
            <div>
              <dt>{t.about.registeredApps}</dt>
              <dd>{t.about.registeredValue(AVAILABLE_APPS.length, APPS.length)}</dd>
            </div>
            <div>
              <dt>{t.about.supportedTargets}</dt>
              <dd>Web · Android · Windows</dd>
            </div>
            <div>
              <dt>{t.about.adaptiveDisplay}</dt>
              <dd>{t.about.adaptiveDisplayValue}</dd>
            </div>
          </dl>

          <div className="sheet-secondary-row">
            <Button kind="link" to="/" variant="primary">
              {t.actions.exploreDirectory}
            </Button>
            <Button kind="anchor" href={getWebLaunchHref('alpha')} variant="secondary">
              <span>{t.actions.openAlpha}</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </section>

        <EcosystemSidebar mode="directory" />
      </div>
    </PageContainer>
  )
}
