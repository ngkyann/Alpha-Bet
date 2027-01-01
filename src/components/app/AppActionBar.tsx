import { ArrowUpRight, Download, Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import { getWebLaunchHref } from '../../services/appRegistry'
import { recordRecentAppId } from '../../services/recentApps'
import type { GreekApp, WebBuildStatus } from '../../types/app'

interface AppActionBarProps {
  app: GreekApp
  webStatus?: WebBuildStatus | null
  showInfoButton?: boolean
  size?: 'sm' | 'md'
  onNavigate?: () => void
  onRecordRecent?: (appId: string) => void
}

/**
 * Standardized action bar across cards, Quick Sheet, and Info pages:
 * - When a web build is available: single "Open" button + "Download" + "Info"
 * - When no web build exists (e.g. APK-only apps): "Download" becomes primary
 *   and expands across to occupy the remaining action space alongside "Info".
 */
export function AppActionBar({
  app,
  webStatus,
  showInfoButton = true,
  size = 'sm',
  onNavigate,
  onRecordRecent,
}: AppActionBarProps) {
  const { t } = useLanguage()
  const hasWeb = app.platforms.includes('web') && webStatus !== 'pending'
  const hasDownloads = app.platforms.some((p) => p === 'android' || p === 'windows')
  const btnSizeClass = size === 'sm' ? 'btn-sm' : ''
  const webHref = getWebLaunchHref(app.id)
  const columns = showInfoButton ? 3 : 2

  const track = () => {
    if (onRecordRecent) {
      onRecordRecent(app.id)
    } else {
      recordRecentAppId(app.id)
    }
  }

  return (
    <div className={`app-action-bar cols-${columns}`}>
      {hasWeb && (
        <a
          href={webHref}
          onClick={track}
          className={`btn btn-primary ${btnSizeClass} ${!hasDownloads && !showInfoButton ? 'btn-span-all' : !hasDownloads ? 'btn-span-2' : ''}`.trim()}
        >
          <span>{t.actions.open}</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      )}

      {hasDownloads && (
        <Link
          to={`/app/${app.id}/install`}
          onClick={() => {
            track()
            onNavigate?.()
          }}
          className={`btn ${hasWeb ? 'btn-secondary' : 'btn-primary'} ${btnSizeClass} ${!hasWeb ? (showInfoButton ? 'btn-span-2' : 'btn-span-all') : ''}`.trim()}
        >
          <Download size={15} aria-hidden="true" />
          <span>{t.actions.download}</span>
        </Link>
      )}

      {showInfoButton && (
        <Link
          to={`/verify/${app.id}`}
          onClick={() => {
            track()
            onNavigate?.()
          }}
          className={`btn btn-secondary ${btnSizeClass} ${!hasWeb && !hasDownloads ? 'btn-span-all' : ''}`.trim()}
        >
          <Info size={15} aria-hidden="true" />
          <span>{t.actions.info}</span>
        </Link>
      )}
    </div>
  )
}
