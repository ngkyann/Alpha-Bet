import { ArrowUpRight, CheckCircle2, Globe, Laptop, MinusCircle, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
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
  const androidFileName = currentApp ? getDownloadFileName(currentApp, 'android') : ''
  const windowsFileName = currentApp ? getDownloadFileName(currentApp, 'windows') : ''
  const isWindowsMsi = windowsFileName.toLowerCase().endsWith('.msi')

  const platformRows = currentApp
    ? [
        {
          id: 'web',
          label: 'Web App',
          Icon: Globe,
          supported: currentApp.platforms.includes('web'),
          detail: !currentApp.platforms.includes('web')
            ? 'Not available'
            : webStatus === 'live'
              ? 'Live in browser'
              : webStatus === 'pending'
                ? 'Pending build'
                : 'Supported',
        },
        {
          id: 'android',
          label: 'Android APK',
          Icon: Smartphone,
          supported: currentApp.platforms.includes('android'),
          detail: currentApp.platforms.includes('android')
            ? androidFileName
            : 'Not available',
        },
        {
          id: 'windows',
          label: 'Windows',
          Icon: Laptop,
          supported: currentApp.platforms.includes('windows'),
          detail: currentApp.platforms.includes('windows')
            ? windowsFileName
            : 'Not available',
        },
      ]
    : []

  return (
    <aside className="companion-column" aria-label="Ecosystem details">
      {currentApp && currentApp.available && (
        <section className="panel-card companion-card">
          <span className="eyebrow">
            {mode === 'install' ? 'INSTALL NOTES' : 'PLATFORM MATRIX'}
          </span>
          <h2 className="companion-title">
            {mode === 'install' ? `Installing ${currentApp.name}` : 'Supported targets'}
          </h2>

          {mode === 'install' ? (
            <ul className="guide-list">
              {currentApp.platforms.includes('android') && (
                <li>
                  <strong>Android (.apk)</strong>
                  <span>Download the APK file and allow package installation on your device.</span>
                </li>
              )}
              {currentApp.platforms.includes('windows') && (
                <li>
                  <strong>{isWindowsMsi ? 'Windows (.msi)' : 'Windows (.zip)'}</strong>
                  <span>
                    {isWindowsMsi
                      ? 'Download and run the Windows x64 .msi installer to set up the desktop app.'
                      : 'Extract the archive to a local folder and launch the executable.'}
                  </span>
                </li>
              )}
              {!currentApp.platforms.includes('web') && (
                <li>
                  <strong>Web browser</strong>
                  <span>Not yet released for web browsers — use a native build instead.</span>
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
        <span className="eyebrow">ACTIVE IN ALPHA-BET</span>
        <h2 className="companion-title">Switch application</h2>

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
