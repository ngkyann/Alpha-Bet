import { useLanguage } from '../../hooks/useLanguage'
import type { Platform, WebBuildStatus } from '../../types/app'

interface AppStatusProps {
  available: boolean
  platforms?: readonly Platform[]
  webStatus?: WebBuildStatus | null
  compact?: boolean
}

export function AppStatus({
  available,
  platforms = [],
  webStatus,
  compact = false,
}: AppStatusProps) {
  const { t } = useLanguage()

  if (!available) {
    return <span className="status-pill muted-pill">{t.status.comingSoon}</span>
  }

  if (webStatus === 'live') {
    return (
      <span className="status-pill live-pill">
        <span className="status-dot is-live" aria-hidden="true" />
        {compact ? t.status.webLive : t.status.liveOnWeb}
      </span>
    )
  }

  if (!platforms.includes('web') && platforms.includes('android')) {
    return (
      <span className="status-pill ready-pill">
        <span className="status-dot is-ready" aria-hidden="true" />
        {t.status.androidApk}
      </span>
    )
  }

  return (
    <span className="status-pill ready-pill">
      <span className="status-dot is-ready" aria-hidden="true" />
      {t.status.available}
    </span>
  )
}
