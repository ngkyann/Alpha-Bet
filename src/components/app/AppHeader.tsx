import { useLanguage } from '../../hooks/useLanguage'
import { formatOrder, getAppDescription } from '../../services/appRegistry'
import type { GreekApp, WebBuildInfo } from '../../types/app'
import { AppStatus } from './AppStatus'

interface AppHeaderProps {
  app: GreekApp
  eyebrow: string
  subtitle?: string
  webInfo?: WebBuildInfo | null
  compact?: boolean
}

export function AppHeader({
  app,
  eyebrow,
  subtitle,
  webInfo,
  compact = false,
}: AppHeaderProps) {
  const { t, lang } = useLanguage()
  const version = webInfo?.version ?? app.version
  const resolvedSubtitle =
    (lang === 'en' ? webInfo?.description : undefined) ??
    subtitle ??
    (app.available
      ? app.platforms.length === 1 && app.platforms[0] === 'android'
        ? getAppDescription(app, t)
        : t.descriptions.versionInEcosystem(version ?? '1.0.0')
      : t.descriptions.reservedSlot)

  return (
    <div className={`app-header ${compact ? 'is-compact' : ''}`}>
      <div className={`app-emblem ${app.available ? 'is-available' : 'is-unavailable'}`}>
        <span className="app-emblem-glyph" aria-hidden="true">
          {app.symbol}
        </span>
        <span className="app-emblem-index">{formatOrder(app.order)}</span>
      </div>

      <div className="app-header-copy">
        <div className="app-header-meta">
          <span className="eyebrow">{eyebrow}</span>
          <AppStatus
            available={app.available}
            platforms={app.platforms}
            webStatus={webInfo?.status}
            compact
          />
        </div>
        <h1 className="app-title">{app.name}</h1>
        {resolvedSubtitle && <p className="app-subtitle">{resolvedSubtitle}</p>}
      </div>
    </div>
  )
}
