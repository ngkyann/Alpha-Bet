import { beforeEach, describe, expect, it, vi } from 'vitest'
import manifest from '../../manifest/apps.json'
import { GREEK_TRIVIA } from '../data/greekTrivia'
import { ACCENT_PRESETS } from '../i18n/preferencesContext'
import { TRANSLATIONS } from '../i18n/translations'
import {
  APPS,
  AVAILABLE_APPS,
  clearProbeCaches,
  formatBytes,
  getAppById,
  getDirectDownloadArtifact,
  getDownloadFileName,
  getRecommendedTarget,
  probeWebApp,
} from './appRegistry'
import {
  clearReleaseCache,
  extractSha256,
  fetchLatestGitHubRelease,
  findAndroidVariants,
  findReleaseAsset,
  formatApkVariantLabel,
  formatShortHash,
  mapRawGitHubRelease,
  normalizeReleaseVersion,
  parseGitHubRepo,
  summarizeReleaseNotes,
} from './githubReleases'
import {
  clearFavoriteIds,
  isFavoriteId,
  readFavoriteIds,
  subscribeFavorites,
  toggleFavoriteId,
} from './favorites'
import { readHapticPreference, writeHapticPreference } from './haptics'
import { clearRecentAppIds, readRecentAppIds, recordRecentAppId, subscribeRecentApps } from './recentApps'
import { normalizeSearchText } from './searchUtils'
import { canUseNativeShare } from './shareUtils'
import {
  captureShortcutFromEvent,
  DEFAULT_FAV_TOGGLE_SHORTCUT,
  formatShortcut,
  formatShortcutParts,
  isReservedShortcut,
  matchesShortcut,
  parseShortcut,
  serializeShortcut,
} from './shortcutUtils'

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

  it('configures Alpha for Web, Android, and Windows matching manifest/apps.json', () => {
    const alpha = getAppById('alpha')
    const alphaEntry = manifest.alpha
    expect(alpha).toBeDefined()
    expect(alpha?.version).toMatch(/^\d+\.\d+\.\d+/)
    expect(alpha?.version).toBe(alphaEntry.version)
    expect(alpha?.platforms).toEqual(['web', 'android', 'windows'])
    expect(alpha?.repository).toBe('https://github.com/ngkyann/Alpha')
    expect(getDownloadFileName(alpha!, 'android').toLowerCase()).toMatch(/\.apk$/)
    expect(getDownloadFileName(alpha!, 'windows').toLowerCase()).toMatch(/\.(msi|exe|zip)$/)

    const androidUrl = getDirectDownloadArtifact(alpha!, 'android')?.url ?? ''
    const windowsUrl = getDirectDownloadArtifact(alpha!, 'windows')?.url ?? ''
    expect(new URL(androidUrl).hostname).toBe('github.com')
    expect(new URL(windowsUrl).hostname).toBe('github.com')
    expect(androidUrl).toBe(alphaEntry.downloads.android)
    expect(windowsUrl).toBe(alphaEntry.downloads.windows)
  })

  it('configures Theta for Android only', () => {
    const theta = getAppById('theta')
    const thetaEntry = manifest.theta
    expect(theta).toBeDefined()
    expect(theta?.version).toBe(thetaEntry.version)
    expect(theta?.platforms).toEqual(['android'])
    expect(theta?.repository).toBe('https://github.com/ngkyann/Theta')
    expect(getDownloadFileName(theta!, 'android')).toBe('Timepamine.apk')
    expect(getDirectDownloadArtifact(theta!, 'android')?.url).toBe(thetaEntry.downloads.android)
    expect(getDirectDownloadArtifact(theta!, 'windows')?.status).toBe('unavailable')
    expect(getRecommendedTarget(theta!, { os: 'windows', isTouchDevice: false })).toBe(
      'Android only',
    )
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

  it('extracts Android split APK variants and labels', () => {
    const release = mapRawGitHubRelease({
      tag_name: 'v2.0.0',
      assets: [
        {
          name: 'app-arm64-v8a-release.apk',
          browser_download_url: 'https://github.com/ngkyann/Alpha/releases/download/v2.0.0/app-arm64-v8a-release.apk',
          size: 1000,
        },
        {
          name: 'app-armeabi-v7a-release.apk',
          browser_download_url: 'https://github.com/ngkyann/Alpha/releases/download/v2.0.0/app-armeabi-v7a-release.apk',
          size: 900,
        },
        {
          name: 'alpha-windows-v2.0.0.msi',
          browser_download_url: 'https://github.com/ngkyann/Alpha/releases/download/v2.0.0/alpha-windows-v2.0.0.msi',
          size: 2000,
        },
      ],
    })
    const variants = findAndroidVariants(release)
    expect(variants).toHaveLength(2)
    expect(variants.map((v) => formatApkVariantLabel(v.name))).toEqual(['arm64-v8a', 'armeabi-v7a'])
  })
})

describe('recentApps, haptics, and shareUtils', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
    })
  })

  it('records, limits, clears, and broadcasts recent app ids', () => {
    const events: string[][] = []
    const unsubscribe = subscribeRecentApps((ids) => events.push(ids))
    recordRecentAppId('alpha')
    recordRecentAppId('theta')
    recordRecentAppId('alpha')
    expect(readRecentAppIds()).toEqual(['alpha', 'theta'])
    clearRecentAppIds()
    expect(readRecentAppIds()).toEqual([])
    expect(events[events.length - 1]).toEqual([])
    unsubscribe()
  })

  it('persists haptic preference safely', () => {
    expect(readHapticPreference()).toBe(true)
    writeHapticPreference(false)
    expect(readHapticPreference()).toBe(false)
  })

  it('returns false for native share when navigator.share is absent', () => {
    expect(canUseNativeShare()).toBe(false)
  })
})

describe('favorites service', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
    })
  })

  it('toggles, deduplicates, normalizes, clears, and broadcasts favorites', () => {
    const events: string[][] = []
    const unsubscribe = subscribeFavorites((ids) => events.push(ids))

    expect(toggleFavoriteId(' Alpha ')).toEqual({ ids: ['alpha'], added: true })
    expect(toggleFavoriteId('theta')).toEqual({ ids: ['theta', 'alpha'], added: true })
    expect(isFavoriteId('ALPHA')).toBe(true)
    expect(toggleFavoriteId('alpha')).toEqual({ ids: ['theta'], added: false })
    expect(isFavoriteId('alpha')).toBe(false)
    expect(readFavoriteIds()).toEqual(['theta'])

    localStorage.setItem('alpha-bet-favorites', JSON.stringify(['Beta', 'beta', '', 42, ' alpha ']))
    expect(readFavoriteIds()).toEqual(['beta', 'alpha'])

    clearFavoriteIds()
    expect(readFavoriteIds()).toEqual([])
    expect(events[events.length - 1]).toEqual([])
    unsubscribe()
  })
})

describe('shortcutUtils', () => {
  const makeEvent = (overrides: Partial<KeyboardEvent>): KeyboardEvent =>
    ({
      key: '',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      ...overrides,
    }) as KeyboardEvent

  it('serializes, parses, and formats shortcut bindings', () => {
    expect(serializeShortcut(DEFAULT_FAV_TOGGLE_SHORTCUT)).toBe('ctrl+b')
    expect(formatShortcut(DEFAULT_FAV_TOGGLE_SHORTCUT)).toBe('Ctrl+B')
    expect(formatShortcutParts({ ctrl: true, alt: true, shift: true, key: 'space' })).toEqual([
      'Ctrl',
      'Alt',
      'Shift',
      'Space',
    ])
    expect(parseShortcut('cmd+shift+f')).toEqual({
      ctrl: true,
      alt: false,
      shift: true,
      key: 'f',
    })
    expect(parseShortcut('alt+f4')).toEqual({
      ctrl: false,
      alt: true,
      shift: false,
      key: 'f4',
    })
    expect(parseShortcut('b')).toBeNull()
    expect(parseShortcut('shift+b')).toBeNull()
    expect(parseShortcut('ctrl+control')).toBeNull()
    expect(parseShortcut('ctrl+enter')).toBeNull()
  })

  it('detects reserved shortcuts and matches keyboard events including metaKey', () => {
    expect(isReservedShortcut({ ctrl: true, alt: false, shift: false, key: 'k' })).toBe(true)
    expect(isReservedShortcut({ ctrl: true, alt: false, shift: false, key: '/' })).toBe(true)
    expect(isReservedShortcut(DEFAULT_FAV_TOGGLE_SHORTCUT)).toBe(false)

    expect(matchesShortcut(makeEvent({ metaKey: true, key: 'B' }), DEFAULT_FAV_TOGGLE_SHORTCUT)).toBe(true)
    expect(matchesShortcut(makeEvent({ ctrlKey: true, shiftKey: true, key: 'b' }), DEFAULT_FAV_TOGGLE_SHORTCUT)).toBe(false)
  })

  it('classifies captured keyboard events accurately', () => {
    expect(captureShortcutFromEvent(makeEvent({ key: 'Escape' }))).toEqual({ status: 'cancel' })
    expect(captureShortcutFromEvent(makeEvent({ key: 'Control', ctrlKey: true }))).toEqual({ status: 'ignore' })
    expect(captureShortcutFromEvent(makeEvent({ key: 'b' }))).toEqual({ status: 'invalid' })
    expect(captureShortcutFromEvent(makeEvent({ key: 'Enter', ctrlKey: true }))).toEqual({ status: 'invalid' })
    expect(captureShortcutFromEvent(makeEvent({ key: 'k', ctrlKey: true }))).toEqual({
      status: 'reserved',
      binding: { ctrl: true, alt: false, shift: false, key: 'k' },
    })
    expect(captureShortcutFromEvent(makeEvent({ key: ' ', altKey: true }))).toEqual({
      status: 'ok',
      binding: { ctrl: false, alt: true, shift: false, key: 'space' },
    })
  })
})

describe('resilient caching & stale fallback', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      get length() {
        return store.size
      },
    })
    clearProbeCaches()
    clearReleaseCache()
  })

  it('does not permanently cache transient web probe failures', async () => {
    const alpha = getAppById('alpha')!
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({ app_name: 'alpha', version: '2.0.0' }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        headers: { get: () => 'text/html' },
      })
    vi.stubGlobal('fetch', fetchMock)

    expect(await probeWebApp(alpha)).toEqual({ status: 'pending' })
    const second = await probeWebApp(alpha)
    expect(second.status).toBe('live')
    expect(second.version).toBe('2.0.0')
    expect(fetchMock).toHaveBeenCalledTimes(3)
    vi.unstubAllGlobals()
  })

  it('falls back to stale cached GitHub release on rate limit or network failure', async () => {
    const staleRelease = {
      tagName: 'v2.0.0',
      version: '2.0.0',
      name: 'Alpha 2.0.0',
      body: 'Cached notes',
      publishedAt: '2026-12-01T00:00:00Z',
      htmlUrl: 'https://github.com/ngkyann/Alpha/releases/tag/v2.0.0',
      assets: [],
      fetchedAt: Date.now() - 60 * 60 * 1000,
    }
    localStorage.setItem('alpha-bet-gh-release:ngkyann/Alpha', JSON.stringify(staleRelease))

    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false, status: 403 })
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchLatestGitHubRelease('https://github.com/ngkyann/Alpha')
    expect(result?.version).toBe('2.0.0')
    expect(result?.body).toBe('Cached notes')
    vi.unstubAllGlobals()
  })

  it('returns null instead of stale cache when forceRefresh fails', async () => {
    const staleRelease = {
      tagName: 'v2.0.0',
      version: '2.0.0',
      name: 'Alpha 2.0.0',
      body: 'Cached notes',
      publishedAt: '2026-12-01T00:00:00Z',
      htmlUrl: 'https://github.com/ngkyann/Alpha/releases/tag/v2.0.0',
      assets: [],
      fetchedAt: Date.now() - 60 * 60 * 1000,
    }
    localStorage.setItem('alpha-bet-gh-release:ngkyann/Alpha', JSON.stringify(staleRelease))

    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false, status: 403 })
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchLatestGitHubRelease('https://github.com/ngkyann/Alpha', {
      forceRefresh: true,
    })
    expect(result).toBeNull()
    vi.unstubAllGlobals()
  })
})
