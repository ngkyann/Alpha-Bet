import { ArrowUpRight, CheckCircle2, Globe, Laptop, MinusCircle, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { AVAILABLE_APPS, formatOrder, getDownloadFileName, getPlatformLabel } from '../../services/appRegistry'
import type { GreekApp, WebBuildStatus } from '../../types/app'

interface EcosystemSidebarProps {
  currentApp?: GreekApp
  webStatus?: WebBuildStatus | null
  mode?: 'verify' | 'install' | 'directory'
}

export function EcosystemSidebar({
  currentApp,
  webStatus,
  mode = 'verify',
}: EcosystemSidebarProps) {
  const { t } = useLanguage()
  const androidFileName = currentApp ? getDownloadFileName(currentApp, 'android') : ''
  const windowsFileName = currentApp ? getDownloadFileName(currentApp, 'windows') : ''
  const isWindowsMsi = windowsFileName.toLowerCase().endsWith('.msi')

  const platformRows = currentApp
    ? [
        {
          id: 'web',
          label: t.platforms.webApp,
          Icon: Globe,
          supported: currentApp.platforms.includes('web'),
          detail: !currentApp.platforms.includes('web')
            ? t.status.notAvailable
            : webStatus === 'live'
              ? t.sidebar.liveInBrowser
              : webStatus === 'pending'
                ? t.sidebar.pendingBuild
                : t.sidebar.supported,
        },
        {
          id: 'android',
          label: t.platforms.androidApk,
          Icon: Smartphone,
          supported: currentApp.platforms.includes('android'),
          detail: currentApp.platforms.includes('android')
            ? androidFileName
            : t.status.notAvailable,
        },
        {
          id: 'windows',
          label: t.platforms.windows,
          Icon: Laptop,
          supported: currentApp.platforms.includes('windows'),
          detail: currentApp.platforms.includes('windows')
            ? windowsFileName
            : t.status.notAvailable,
        },
      ]
    : []

  return (
    <aside className="companion-column" aria-label={t.sidebar.ariaLabel}>
      {currentApp && currentApp.available && (
        <section className="panel-card companion-card">
          <span className="eyebrow">
            {mode === 'install' ? t.sidebar.installNotesEyebrow : t.sidebar.platformMatrixEyebrow}
          </span>
          <h2 className="companion-title">
            {mode === 'install'
              ? t.sidebar.installingTitle(currentApp.name)
              : t.sidebar.supportedTargetsTitle}
          </h2>

          {mode === 'install' ? (
            <ul className="guide-list">
              {currentApp.platforms.includes('android') && (
                <li>
                  <strong>{t.sidebar.androidTitle}</strong>
                  <span>{t.sidebar.androidGuide}</span>
                </li>
              )}
              {currentApp.platforms.includes('windows') && (
                <li>
                  <strong>{isWindowsMsi ? t.sidebar.windowsMsiTitle : t.sidebar.windowsZipTitle}</strong>
                  <span>
                    {isWindowsMsi ? t.sidebar.windowsMsiGuide : t.sidebar.windowsZipGuide}
                  </span>
                </li>
              )}
              {!currentApp.platforms.includes('web') && (
                <li>
                  <strong>{t.sidebar.webBrowserTitle}</strong>
                  <span>{t.sidebar.webMissingGuide}</span>
                </li>
              )}
            </ul>
          ) : (
            <ul className="matrix-list">
              {platformRows.map(({ id, label, Icon, supported, detail }) => (
                <li key={id} className={`matrix-item ${supported ? 'is-supported' : 'is-unsupported'}`}>
                  <div className="matrix-icon" aria-hidden="true">
                    <Icon size={16} />
                  </div>
                  <div className="matrix-copy">
                    <strong>{label}</strong>
                    <span>{detail}</span>
                  </div>
                  {supported ? (
                    <CheckCircle2 size={16} className="matrix-check" aria-hidden="true" />
                  ) : (
                    <MinusCircle size={16} className="matrix-muted" aria-hidden="true" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="panel-card companion-card">
        <span className="eyebrow">{t.sidebar.activeEyebrow}</span>
        <h2 className="companion-title">{t.sidebar.switchTitle}</h2>

        <div className="switcher-list">
          {AVAILABLE_APPS.map((item) => {
            const isCurrent = currentApp?.id === item.id
            return (
              <Link
                key={item.id}
                to={`/verify/${item.id}`}
                className={`switcher-item ${isCurrent ? 'is-current' : ''}`}
              >
                <span className="switcher-glyph" aria-hidden="true">
                  {item.symbol}
                </span>
                <div className="switcher-copy">
                  <strong>
                    {item.name} <small>{formatOrder(item.order)}</small>
                  </strong>
                  <span>{item.platforms.map(getPlatformLabel).join(' · ')}</span>
                </div>
                <ArrowUpRight size={15} className="switcher-arrow" aria-hidden="true" />
              </Link>
            )
          })}
        </div>
      </section>
    </aside>
  )
}
