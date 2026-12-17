import { Clock, Download, Laptop, Smartphone } from 'lucide-react'
import { useDownloadArtifactInfo } from '../../hooks/useAppLiveInfo'
import { formatBytes, getDownloadFileName } from '../../services/appRegistry'
import type { DeviceOS, DownloadPlatform, GreekApp } from '../../types/app'

interface PlatformCardProps {
  app: GreekApp
  platform: DownloadPlatform
  deviceOs?: DeviceOS
}

export function PlatformCard({ app, platform, deviceOs }: PlatformCardProps) {
  const artifact = useDownloadArtifactInfo(app, platform)
  const fileName = artifact?.fileName ?? getDownloadFileName(app, platform)
  const isMsi = fileName.toLowerCase().endsWith('.msi')
  const title = platform === 'android' ? 'Android' : 'Windows'
  const detail =
    platform === 'android'
      ? 'Android application package (.apk)'
      : isMsi
        ? 'Windows x64 installer (.msi)'
        : 'Windows desktop installer / archive'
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
          {isCurrentDevice && <span className="device-chip">Your device</span>}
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
          <span className="status-pill muted-pill">Checking...</span>
        )}
        {artifact?.status === 'ready' && artifact.url && (
          <a
            className="btn btn-primary btn-sm"
            href={artifact.url}
            download={fileName}
            rel="noopener noreferrer"
          >
            <Download size={15} />
            <span>Download</span>
          </a>
        )}
        {artifact?.status === 'pending' && (
          <span className="status-pill muted-pill" title="Release package has not been uploaded yet.">
            <Clock size={12} aria-hidden="true" />
            <span>Pending upload</span>
          </span>
        )}
      </div>
    </div>
  )
}
