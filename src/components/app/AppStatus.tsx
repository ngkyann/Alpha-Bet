import type { WebBuildStatus } from '../../types/app'

interface AppStatusProps {
  available: boolean
  webStatus?: WebBuildStatus | null
  compact?: boolean
}

export function AppStatus({ available, webStatus, compact = false }: AppStatusProps) {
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

  if (webStatus === 'pending') {
    return (
      <span className="status-pill ready-pill">
        <span className="status-dot is-ready" aria-hidden="true" />
        {compact ? 'Registered' : 'Available · Web pending'}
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
