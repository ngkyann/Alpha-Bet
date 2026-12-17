import { Clock, Download, Laptop, Smartphone } from 'lucide-react'
import { useDownloadArtifactInfo } from '../../hooks/useAppLiveInfo'
import { useLanguage } from '../../hooks/useLanguage'
import { formatBytes, getDownloadFileName } from '../../services/appRegistry'
import type { DeviceOS, DownloadPlatform, GreekApp } from '../../types/app'

interface PlatformCardProps {
  app: GreekApp
  platform: DownloadPlatform
  deviceOs?: DeviceOS
}

export function PlatformCard({ app, platform, deviceOs }: PlatformCardProps) {
  const { t } = useLanguage()
  const artifact = useDownloadArtifactInfo(app, platform)
  const fileName = artifact?.fileName ?? getDownloadFileName(app, platform)
  const isMsi = fileName.toLowerCase().endsWith('.msi')
  const title = platform === 'android' ? t.platforms.android : t.platforms.windows
  const detail =
    platform === 'android'
      ? t.platforms.androidPackageDetail
      : isMsi
        ? t.platforms.windowsMsiDetail
        : t.platforms.windowsArchiveDetail
  const Icon = platform === 'android' ? Smartphone : Laptop
  const isCurrentDevice = deviceOs === platform
  const formattedSize = formatBytes(artifact?.sizeBytes)

  return (
    <div className={`platform-card ${isCurrentDevice ? 'is-recommended' : ''}`}>
      <div className="platform-card-icon" aria-hidden="true">
        <Icon size={20} />
      </div>

      <div className="platform-card-copy">
        <div className="platform-card-title-row">
          <strong>{title}</strong>
          {isCurrentDevice && <span className="device-chip">{t.platforms.yourDevice}</span>}
        </div>
        <span>{detail}</span>
        {artifact && (
          <small className="platform-file-meta">
            {fileName}
            {formattedSize ? ` · ${formattedSize}` : ''}
          </small>
        )}
      </div>

      <div className="platform-card-action">
        {!artifact && (
          <span className="status-pill muted-pill">{t.status.checking}</span>
        )}
        {artifact?.status === 'ready' && artifact.url && (
          <a
            className="btn btn-primary btn-sm"
            href={artifact.url}
            download={fileName}
            rel="noopener noreferrer"
          >
            <Download size={15} />
            <span>{t.actions.download}</span>
          </a>
        )}
        {artifact?.status === 'pending' && (
          <span className="status-pill muted-pill" title={t.status.pendingUploadTitle}>
            <Clock size={12} aria-hidden="true" />
            <span>{t.status.pendingUpload}</span>
          </span>
        )}
      </div>
    </div>
  )
}
