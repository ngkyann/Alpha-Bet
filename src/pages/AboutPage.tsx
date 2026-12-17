import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { APPS, AVAILABLE_APPS, getWebLaunchHref } from '../services/appRegistry'

export function AboutPage() {
  return (
    <PageContainer subpage title="About — Alpha-Bet">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to directory</span>
      </Link>

      <div className="subpage-layout">
        <section className="panel-card about-card">
          <span className="eyebrow">ABOUT THE PROJECT</span>
          <h1 className="about-title">Alpha-Bet</h1>
          <p className="panel-copy">
            A central hub for discovering, opening, and downloading applications across the Alpha
            ecosystem. Every entry maps to a slot in the 24-letter Greek alphabet so web apps and
            cross-platform packages stay organized in one place.
          </p>

          <dl className="info-list">
            <div>
              <dt>Registered applications</dt>
              <dd>
                {AVAILABLE_APPS.length} of {APPS.length} letters active
              </dd>
            </div>
            <div>
              <dt>Supported targets</dt>
              <dd>Web · Android · Windows</dd>
            </div>
            <div>
              <dt>Adaptive display</dt>
              <dd>System, Light & Dark modes</dd>
            </div>
          </dl>

          <div className="sheet-secondary-row">
            <Button kind="link" to="/" variant="primary">
              Explore directory
            </Button>
            <Button kind="anchor" href={getWebLaunchHref('alpha')} variant="secondary">
              <span>Open Alpha</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </section>

        <EcosystemSidebar mode="directory" />
      </div>
    </PageContainer>
  )
}
