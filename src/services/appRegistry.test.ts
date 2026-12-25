import { describe, expect, it } from 'vitest'
import { GREEK_TRIVIA } from '../data/greekTrivia'
import { ACCENT_PRESETS } from '../i18n/preferencesContext'
import { TRANSLATIONS } from '../i18n/translations'
import {
  APPS,
  AVAILABLE_APPS,
  formatBytes,
  getAppById,
  getDirectDownloadArtifact,
  getDownloadFileName,
  getRecommendedTarget,
} from './appRegistry'
import {
  extractSha256,
  findReleaseAsset,
  formatShortHash,
  mapRawGitHubRelease,
  normalizeReleaseVersion,
  parseGitHubRepo,
  summarizeReleaseNotes,
} from './githubReleases'
import { normalizeSearchText } from './searchUtils'

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = []
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...collectKeys(value as Record<string, unknown>, full))
    } else {
      keys.push(full)
    }
  }
  return keys.sort()
}

describe('appRegistry configuration', () => {
  it('registers all 24 Greek alphabet entries with Alpha and Theta active', () => {
    expect(APPS).toHaveLength(24)
    expect(AVAILABLE_APPS.map((app) => app.id)).toEqual(['alpha', 'theta'])
  })

  it('configures Alpha for Web, Android, and Windows with synced v1.2.0 GitHub Releases', () => {
    const alpha = getAppById('alpha')
    expect(alpha).toBeDefined()
    expect(alpha?.version).toBe('1.2.0')
    expect(alpha?.platforms).toEqual(['web', 'android', 'windows'])
    expect(alpha?.repository).toBe('https://github.com/ngkyann/Alpha')
    expect(getDownloadFileName(alpha!, 'android')).toBe('app-arm64-v8a-release.apk')
    expect(getDownloadFileName(alpha!, 'windows')).toBe('alpha-windows-v1.2.0.msi')
    expect(getDirectDownloadArtifact(alpha!, 'android')?.url).toBe(
      'https://github.com/ngkyann/Alpha/releases/download/v1.2.0/app-arm64-v8a-release.apk',
    )
    expect(getDirectDownloadArtifact(alpha!, 'windows')?.url).toBe(
      'https://github.com/ngkyann/Alpha/releases/download/v1.2.0/alpha-windows-v1.2.0.msi',
    )
  })

  it('configures Theta for Android only', () => {
    const theta = getAppById('theta')
    expect(theta).toBeDefined()
    expect(theta?.platforms).toEqual(['android'])
    expect(theta?.repository).toBe('https://github.com/ngkyann/Theta')
    expect(getDownloadFileName(theta!, 'android')).toBe('Theta.apk')
    expect(getDirectDownloadArtifact(theta!, 'windows')?.status).toBe('unavailable')
    expect(
      getRecommendedTarget(theta!, { os: 'windows', isTouchDevice: false, preferredLabel: '' }),
    ).toBe('Android only')
  })

  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBeNull()
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1536)).toBe('1.5 KB')
    expect(formatBytes(25 * 1024 * 1024)).toBe('25 MB')
  })
})

describe('githubReleases helpers', () => {
  it('parses GitHub repository URLs safely', () => {
    expect(parseGitHubRepo('https://github.com/ngkyann/Alpha')).toEqual({
      owner: 'ngkyann',
      repo: 'Alpha',
    })
    expect(parseGitHubRepo('https://example.com/ngkyann/Alpha')).toBeNull()
    expect(parseGitHubRepo(undefined)).toBeNull()
  })

  it('normalizes version tags and maps release assets', () => {
    expect(normalizeReleaseVersion('v1.2.3')).toBe('1.2.3')
    expect(normalizeReleaseVersion('Version_1.0.0')).toBe('1.0.0')
    const mapped = mapRawGitHubRelease({
      tag_name: 'v1.4.0',
      name: 'Release 1.4.0',
      body: '## Changes\n- Added feature A\n* Fixed bug B',
      published_at: '2026-12-01T10:00:00Z',
      html_url: 'https://github.com/ngkyann/Alpha/releases/tag/v1.4.0',
      assets: [
        {
          name: 'app-arm64-v8a-release.apk',
          browser_download_url: 'https://github.com/ngkyann/Alpha/releases/download/v1.4.0/app-arm64-v8a-release.apk',
          size: 42000000,
          download_count: 15,
        },
        {
          name: 'alpha-windows-v1.4.0.msi',
          browser_download_url: 'https://github.com/ngkyann/Alpha/releases/download/v1.4.0/alpha-windows-v1.4.0.msi',
          size: 75000000,
          download_count: 9,
        },
      ],
    })
    expect(mapped?.version).toBe('1.4.0')
    expect(mapped?.assets).toHaveLength(2)
    expect(findReleaseAsset(mapped, 'Alpha.apk', 'android')?.name).toBe('app-arm64-v8a-release.apk')
    expect(findReleaseAsset(mapped, 'Alpha-Windows-x64.msi', 'windows')?.name).toBe('alpha-windows-v1.4.0.msi')
    expect(summarizeReleaseNotes(mapped!.body)).toEqual([
      'Changes',
      '• Added feature A',
      '• Fixed bug B',
    ])
  })
})

describe('searchUtils', () => {
  it('normalizes Vietnamese diacritics for fuzzy matching', () => {
    expect(normalizeSearchText('Khả dụng · Đang chạy')).toBe('kha dung · dang chay')
    expect(normalizeSearchText('Sắp ra mắt')).toBe('sap ra mat')
  })
})

describe('i18n translation parity', () => {
  it('keeps identical key sets between English and Vietnamese', () => {
    const enKeys = collectKeys(TRANSLATIONS.en as unknown as Record<string, unknown>)
    const viKeys = collectKeys(TRANSLATIONS.vi as unknown as Record<string, unknown>)
    expect(viKeys).toEqual(enKeys)
  })

  it('provides localized labels for all accent presets', () => {
    for (const preset of ACCENT_PRESETS) {
      expect(TRANSLATIONS.en.accent[preset.id].length).toBeGreaterThan(0)
      expect(TRANSLATIONS.vi.accent[preset.id].length).toBeGreaterThan(0)
    }
    expect(TRANSLATIONS.en.accent.aurora.length).toBeGreaterThan(0)
    expect(TRANSLATIONS.vi.accent.aurora.length).toBeGreaterThan(0)
  })
})

describe('SHA-256 digest & Greek trivia helpers', () => {
  it('extracts and shortens valid sha256 digests', () => {
    const sample = 'a'.repeat(64)
    expect(extractSha256(`sha256:${sample}`)).toBe(sample)
    expect(extractSha256(sample)).toBe(sample)
    expect(extractSha256('md5:1234')).toBeNull()
    expect(formatShortHash(sample)).toBe('aaaaaaaa…aaaaaa')
  })

  it('provides trivia entries for all 24 Greek letters', () => {
    for (const app of APPS) {
      expect(GREEK_TRIVIA[app.id]).toBeDefined()
      expect(GREEK_TRIVIA[app.id].enNote.length).toBeGreaterThan(0)
      expect(GREEK_TRIVIA[app.id].viNote.length).toBeGreaterThan(0)
    }
  })
})
