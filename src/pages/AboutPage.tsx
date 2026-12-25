import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, Download, ExternalLink, FileText, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import licenseRaw from '../../LICENSE?raw'
import readmeRaw from '../../README.md?raw'
import { EcosystemSidebar } from '../components/app/EcosystemSidebar'
import { PageContainer } from '../components/layout/PageContainer'
import { BrandLogo } from '../components/ui/BrandLogo'
import { Button } from '../components/ui/Button'
import { SimpleMarkdown } from '../components/ui/SimpleMarkdown'
import { SITE_META } from '../data/navigation'
import { useLanguage } from '../hooks/useLanguage'
import { usePreferences } from '../hooks/usePreferences'
import { APPS, AVAILABLE_APPS, getWebLaunchHref } from '../services/appRegistry'
import { triggerHaptic } from '../services/haptics'

type DocTab = 'readme' | 'license'

export function AboutPage() {
  const { t } = useLanguage()
  const { canInstallPwa, promptInstallPwa } = usePreferences()
  const [docTab, setDocTab] = useState<DocTab>('readme')

  const handleTabChange = (next: DocTab) => {
    if (next === docTab) return
    triggerHaptic(6)
    setDocTab(next)
  }

  return (
    <PageContainer subpage title={t.titles.about}>
      <Link to="/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{t.actions.backToDirectory}</span>
      </Link>

      <div className="subpage-layout">
        <div className="about-main-stack">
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
                <dt>{t.labels.version}</dt>
                <dd>
                  <span className="version-tag">v{SITE_META.version}</span>
                </dd>
              </div>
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
              <div>
                <dt>{t.about.repository}</dt>
                <dd>
                  <a
                    href={SITE_META.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-status text-accent"
                  >
                    <span>ngkyann/Alpha-Bet</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div>
                <dt>{t.about.license}</dt>
                <dd>{t.about.licenseValue}</dd>
              </div>
            </dl>

            <div className="about-actions">
              <Button kind="link" to="/" variant="primary">
                {t.actions.exploreDirectory}
              </Button>
              <Button kind="anchor" href={getWebLaunchHref('alpha')} variant="secondary">
                <span>{t.actions.openAlpha}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Button>
              <a
                href={SITE_META.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <span>{t.about.githubButton}</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
            {canInstallPwa && (
              <div className="about-install-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={promptInstallPwa}
                >
                  <Download size={15} aria-hidden="true" />
                  <span>{t.pwa.commandLabel}</span>
                </button>
              </div>
            )}
          </section>

          <section className="panel-card about-docs-card" aria-labelledby="about-docs-heading">
            <div className="about-docs-header">
              <div>
                <span className="eyebrow">{t.about.docsEyebrow}</span>
                <h2 id="about-docs-heading" className="companion-title">
                  {t.about.docsTitle}
                </h2>
              </div>

              <div className="doc-tabs" data-tab={docTab} role="tablist" aria-label={t.about.docsTitle}>
                <span className="doc-slider" aria-hidden="true" />
                <button
                  type="button"
                  role="tab"
                  aria-selected={docTab === 'readme'}
                  className={`doc-tab ${docTab === 'readme' ? 'is-active' : ''}`}
                  onClick={() => handleTabChange('readme')}
                >
                  <FileText size={13} aria-hidden="true" />
                  <span>{t.about.readmeTab}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={docTab === 'license'}
                  className={`doc-tab ${docTab === 'license' ? 'is-active' : ''}`}
                  onClick={() => handleTabChange('license')}
                >
                  <Scale size={13} aria-hidden="true" />
                  <span>{t.about.licenseTab}</span>
                </button>
              </div>
            </div>

            <div key={docTab} className="doc-panel-body">
              {docTab === 'readme' ? (
                <SimpleMarkdown content={readmeRaw} />
              ) : (
                <pre className="doc-pre license-pre">{licenseRaw.trim()}</pre>
              )}
            </div>
          </section>
        </div>

        <EcosystemSidebar mode="directory" />
      </div>
    </PageContainer>
  )
}
