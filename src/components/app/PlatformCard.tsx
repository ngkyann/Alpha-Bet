import { useState } from 'react'
import { Clock, Copy, Download, Laptop, QrCode, ShieldCheck, Smartphone } from 'lucide-react'
import { useDownloadArtifactInfo } from '../../hooks/useAppLiveInfo'
import { useLanguage } from '../../hooks/useLanguage'
import { useToast } from '../../hooks/useToast'
import { formatBytes, getDownloadFileName } from '../../services/appRegistry'
import {
  findAndroidVariants,
  findReleaseAsset,
  formatApkVariantLabel,
  formatShortHash,
  type GitHubReleaseInfo,
} from '../../services/githubReleases'
import { recordRecentAppId } from '../../services/recentApps'
import type { DeviceOS, DownloadPlatform, GreekApp } from '../../types/app'
import { QrDownloadModal } from './QrDownloadModal'

interface PlatformCardProps {
  app: GreekApp
  platform: DownloadPlatform
  deviceOs?: DeviceOS
  release?: GitHubReleaseInfo | null
}

export function PlatformCard({ app, platform, deviceOs, release = null }: PlatformCardProps) {
  const { t, lang } = useLanguage()
  const { showToast } = useToast()
  const [qrOpen, setQrOpen] = useState(false)
  const artifact = useDownloadArtifactInfo(app, platform)
  const defaultFileName = artifact?.fileName ?? getDownloadFileName(app, platform)
  const releaseAsset = findReleaseAsset(release, defaultFileName, platform)
  const fileName = releaseAsset?.name ?? defaultFileName
  const downloadUrl = releaseAsset?.browserDownloadUrl ?? artifact?.url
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
  const formattedSize = formatBytes(releaseAsset?.sizeBytes || artifact?.sizeBytes)
  const showQrButton = platform === 'android' && deviceOs !== 'android' && Boolean(downloadUrl)
  const apkVariants = platform === 'android' ? findAndroidVariants(release) : []
  const extraApkVariants =
    apkVariants.length > 1
      ? apkVariants.filter((asset) => asset.name !== fileName)
      : []

  const copyText = async (value: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(value)
      showToast(successMessage, 'success')
    } catch {
      showToast(t.share.copyFailed, 'error')
    }
  }

  const handleCopyUrl = () => {
    if (!downloadUrl) return
    void copyText(downloadUrl, t.share.copiedDownload)
  }

  const handleCopyDigest = (digest?: string | null) => {
    if (!digest) return
    void copyText(digest, t.sha256.copied)
  }

  return (
    <>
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
              {releaseAsset && releaseAsset.downloadCount > 0
                ? ` · ${releaseAsset.downloadCount.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')}↓`
                : ''}
            </small>
          )}
          {releaseAsset?.digest && (
            <button
              type="button"
              className="sha256-btn"
              onClick={() => handleCopyDigest(releaseAsset.digest)}
              title={t.sha256.copyLabel}
              aria-label={t.sha256.copyLabel}
            >
              <ShieldCheck size={12} aria-hidden="true" />
              <span>sha256: {formatShortHash(releaseAsset.digest)}</span>
              <Copy size={11} aria-hidden="true" />
            </button>
          )}
          {extraApkVariants.length > 0 && (
            <div className="apk-variant-row" aria-label={t.platforms.androidVariants}>
              <span className="apk-variant-label">{t.platforms.otherVariants}:</span>
              {extraApkVariants.map((variant) => {
                const variantSize = formatBytes(variant.sizeBytes)
                return (
                  <span key={variant.name} className="apk-variant-group">
                    <a
                      href={variant.browserDownloadUrl}
                      download={variant.name}
                      rel="noopener noreferrer"
                      className="apk-variant-chip"
                      title={variant.name}
                      onClick={() => recordRecentAppId(app.id)}
                    >
                      <Download size={10} aria-hidden="true" />
                      <span>
                        {formatApkVariantLabel(variant.name)}
                        {variantSize ? ` · ${variantSize}` : ''}
                      </span>
                    </a>
                    {variant.digest && (
                      <button
                        type="button"
                        className="sha256-mini-btn"
                        onClick={() => handleCopyDigest(variant.digest)}
                        title={`${t.sha256.copyLabel} (${formatApkVariantLabel(variant.name)}: ${formatShortHash(variant.digest)})`}
                        aria-label={`${t.sha256.copyLabel} (${formatApkVariantLabel(variant.name)})`}
                      >
                        <ShieldCheck size={11} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                )
              })}
            </div>
          )}
        </div>

        <div className="platform-card-action">
          {!artifact && (
            <span className="status-pill muted-pill">{t.status.checking}</span>
          )}
          {downloadUrl && (
            <div className="platform-action-group">
              <a
                className="btn btn-primary btn-sm"
                href={downloadUrl}
                download={fileName}
                rel="noopener noreferrer"
                onClick={() => recordRecentAppId(app.id)}
              >
                <Download size={15} />
                <span>{t.actions.download}</span>
              </a>
              <button
                type="button"
                className="icon-action-btn"
                onClick={handleCopyUrl}
                aria-label={t.share.copyDownloadLink}
                title={t.share.copyDownloadLink}
              >
                <Copy size={15} />
              </button>
              {showQrButton && (
                <button
                  type="button"
                  className="icon-action-btn"
                  onClick={() => setQrOpen(true)}
                  aria-label={t.share.qrButton}
                  title={t.share.qrButton}
                >
                  <QrCode size={15} />
                </button>
              )}
            </div>
          )}
          {!downloadUrl && artifact?.status === 'pending' && (
            <span className="status-pill muted-pill" title={t.status.pendingUploadTitle}>
              <Clock size={12} aria-hidden="true" />
              <span>{t.status.pendingUpload}</span>
            </span>
          )}
        </div>
      </div>

      {showQrButton && downloadUrl && (
        <QrDownloadModal
          open={qrOpen}
          appName={app.name}
          fileName={fileName}
          url={downloadUrl}
          onClose={() => setQrOpen(false)}
        />
      )}
    </>
  )
}
