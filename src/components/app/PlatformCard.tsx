import { Clock, Download, Laptop, Smartphone } from 'lucide-react'
import { useDownloadArtifactInfo } from '../../hooks/useAppLiveInfo'
import { formatBytes } from '../../services/appRegistry'
import type { DeviceOS, DownloadPlatform, GreekApp } from '../../types/app'

interface PlatformCardProps {
  app: GreekApp
  platform: DownloadPlatform
  deviceOs?: DeviceOS
}

const PLATFORM_META: Record<
  DownloadPlatform,
  { title: string; detail: string; Icon: typeof Smartphone }
> = {
  android: {
    title: 'Android',
    detail: 'Android application package (.apk)',
    Icon: Smartphone,
  },
  windows: {
    title: 'Windows',
    detail: 'Windows desktop installer / archive',
    Icon: Laptop,
  },
}

export function PlatformCard({ app, platform, deviceOs }: PlatformCardProps) {
  const artifact = useDownloadArtifactInfo(app, platform)
  const { title, detail, Icon } = PLATFORM_META[platform]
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
            {artifact.fileName}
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
            download={artifact.fileName}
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
