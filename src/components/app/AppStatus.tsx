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
  if (!available) {
    return <span className="status-pill muted-pill">Coming soon</span>
  }

  if (webStatus === 'live') {
    return (
      <span className="status-pill live-pill">
        <span className="status-dot is-live" aria-hidden="true" />
        {compact ? 'Web Live' : 'Live on Web'}
      </span>
    )
  }

  if (!platforms.includes('web') && platforms.includes('android')) {
    return (
      <span className="status-pill ready-pill">
        <span className="status-dot is-ready" aria-hidden="true" />
        Android APK
      </span>
    )
  }

  return (
    <span className="status-pill ready-pill">
      <span className="status-dot is-ready" aria-hidden="true" />
      Available
    </span>
  )
}
