import { useState } from 'react'
import { ChevronDown, Clock, ExternalLink, Tag } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import {
  formatReleaseDate,
  summarizeReleaseNotes,
  type GitHubReleaseInfo,
} from '../../services/githubReleases'

interface ReleaseNotesCardProps {
  release: GitHubReleaseInfo | null
  loading: boolean
  repositoryUrl?: string
}

export function ReleaseNotesCard({ release, loading, repositoryUrl }: ReleaseNotesCardProps) {
  const { lang, t } = useLanguage()
  const [expanded, setExpanded] = useState(false)

  if (!repositoryUrl) return null

  const formattedDate = formatReleaseDate(release?.publishedAt, lang)
  const noteLines = release ? summarizeReleaseNotes(release.body, 12) : []
  const installerAssets = release
    ? release.assets.filter((asset) => !(/web/i.test(asset.name) && asset.name.toLowerCase().endsWith('.zip')))
    : []
  const countSource = installerAssets.length > 0 ? installerAssets : release?.assets ?? []
  const totalDownloads = countSource.reduce((sum, asset) => sum + asset.downloadCount, 0)
  const releaseHref = release?.htmlUrl || `${repositoryUrl}/releases/latest`

  return (
    <div className="release-meta-card">
      <div className="release-meta-top">
        <div className="release-meta-badges">
          {loading ? (
            <span className="status-pill muted-pill">{t.releases.loadingMeta}</span>
          ) : release ? (
            <>
              <span className="status-pill ready-pill">
                <Tag size={12} aria-hidden="true" />
                <span>{release.tagName}</span>
              </span>
              {formattedDate && (
                <span className="release-meta-detail">
                  {t.releases.publishedOn}: {formattedDate}
                </span>
              )}
              {totalDownloads > 0 && (
                <span className="release-meta-detail">
                  {t.releases.downloadsCount(totalDownloads.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US'))}
                </span>
              )}
            </>
          ) : (
            <span className="release-meta-detail">{t.releases.latestTag}</span>
          )}
        </div>

        <a
          href={releaseHref}
          target="_blank"
          rel="noopener noreferrer"
          className="release-ext-link"
        >
          <span>{t.releases.viewRelease}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>

      {release && (
        <>
          <button
            type="button"
            className={`release-toggle-btn ${expanded ? 'is-expanded' : ''}`}
            onClick={() => setExpanded((current) => !current)}
            aria-expanded={expanded}
          >
            <span>{expanded ? t.releases.hideChangelog : t.releases.showChangelog}</span>
            <ChevronDown size={15} aria-hidden="true" />
          </button>

          <div className={`release-collapse ${expanded ? 'is-expanded' : ''}`}>
            <div className="release-collapse-inner">
              {noteLines.length > 0 ? (
                <ul className="release-notes-list">
                  {noteLines.map((line, index) => (
                    <li key={index}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="release-empty-notes">{t.releases.noChangelog}</p>
              )}
            </div>
          </div>
        </>
      )}

      <p className="sync-delay-note is-compact">
        <Clock size={13} aria-hidden="true" />
        <span>{t.releases.syncDelayNotice}</span>
      </p>
    </div>
  )
}
