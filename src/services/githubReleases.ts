export interface GitHubReleaseAsset {
  name: string
  browserDownloadUrl: string
  sizeBytes: number
  downloadCount: number
  contentType: string
  digest: string | null
}

export interface GitHubReleaseInfo {
  tagName: string
  version: string
  name: string
  body: string
  publishedAt: string | null
  htmlUrl: string
  assets: GitHubReleaseAsset[]
  fetchedAt: number
}

interface RawGitHubAsset {
  name?: string
  browser_download_url?: string
  size?: number
  download_count?: number
  content_type?: string
  digest?: string | null
}

interface RawGitHubRelease {
  tag_name?: string
  name?: string
  body?: string
  published_at?: string
  html_url?: string
  assets?: RawGitHubAsset[]
}

const CACHE_PREFIX = 'alpha-bet-gh-release:'
const CACHE_TTL_MS = 15 * 60 * 1000
const RELEASE_FETCH_TIMEOUT_MS = 10_000
const memoryCache = new Map<string, { token: symbol; promise: Promise<GitHubReleaseInfo | null> }>()
const releaseListeners = new Set<() => void>()

function createTimeoutSignal(timeoutMs: number): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs)
  }
  return undefined
}

export function subscribeReleaseUpdates(listener: () => void): () => void {
  releaseListeners.add(listener)
  return () => {
    releaseListeners.delete(listener)
  }
}

export function notifyReleaseUpdates(): void {
  for (const listener of releaseListeners) {
    listener()
  }
}

/**
 * Extracts `{ owner, repo }` from a standard GitHub repository URL.
 */
export function parseGitHubRepo(repositoryUrl?: string): { owner: string; repo: string } | null {
  if (!repositoryUrl) return null
  try {
    const parsed = new URL(repositoryUrl)
    if (parsed.hostname.toLowerCase() !== 'github.com') return null
    const segments = parsed.pathname.split('/').filter(Boolean)
    if (segments.length < 2) return null
    const owner = segments[0]
    const repo = segments[1].replace(/\.git$/i, '')
    if (!owner || !repo) return null
    return { owner, repo }
  } catch {
    return null
  }
}

export function normalizeReleaseVersion(tagName: string): string {
  const cleaned = tagName.trim()
  const match = cleaned.match(/(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)/)
  if (match) return match[1]
  return cleaned.replace(/^(?:version[_-]?|release[_-]?|v)/i, '')
}

export function clearReleaseCache(): void {
  memoryCache.clear()
  try {
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i)
      if (key && key.startsWith(CACHE_PREFIX)) keysToRemove.push(key)
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key)
    }
  } catch {
    // Ignore storage access errors.
  }
  notifyReleaseUpdates()
}

function readCachedRelease(
  cacheKey: string,
  options?: { allowStale?: boolean },
): GitHubReleaseInfo | null {
  try {
    const raw = localStorage.getItem(cacheKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<GitHubReleaseInfo>
    if (
      !parsed ||
      typeof parsed.fetchedAt !== 'number' ||
      typeof parsed.tagName !== 'string' ||
      typeof parsed.version !== 'string' ||
      !Array.isArray(parsed.assets)
    ) {
      return null
    }
    if (!options?.allowStale && Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null
    return parsed as GitHubReleaseInfo
  } catch {
    return null
  }
}

function writeCachedRelease(cacheKey: string, info: GitHubReleaseInfo): void {
  try {
    localStorage.setItem(cacheKey, JSON.stringify(info))
  } catch {
    // Ignore storage quota or restricted context errors.
  }
}

export function extractSha256(digest?: string | null): string | null {
  if (!digest) return null
  const trimmed = digest.trim()
  const match = trimmed.match(/^sha256:([a-f0-9]{64})$/i)
  if (match) return match[1].toLowerCase()
  if (/^[a-f0-9]{64}$/i.test(trimmed)) return trimmed.toLowerCase()
  return null
}

export function formatShortHash(hash: string): string {
  if (hash.length <= 16) return hash
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`
}

export function mapRawGitHubRelease(raw: RawGitHubRelease, fetchedAt = Date.now()): GitHubReleaseInfo | null {
  if (!raw.tag_name) return null
  const assets: GitHubReleaseAsset[] = (raw.assets ?? [])
    .filter((asset): asset is Required<Pick<RawGitHubAsset, 'name' | 'browser_download_url'>> & RawGitHubAsset =>
      Boolean(asset.name && asset.browser_download_url),
    )
    .map((asset) => ({
      name: asset.name,
      browserDownloadUrl: asset.browser_download_url,
      sizeBytes: typeof asset.size === 'number' ? asset.size : 0,
      downloadCount: typeof asset.download_count === 'number' ? asset.download_count : 0,
      contentType: asset.content_type ?? '',
      digest: extractSha256(asset.digest),
    }))

  return {
    tagName: raw.tag_name,
    version: normalizeReleaseVersion(raw.tag_name),
    name: raw.name?.trim() || raw.tag_name,
    body: raw.body?.trim() || '',
    publishedAt: raw.published_at ?? null,
    htmlUrl: raw.html_url ?? '',
    assets,
    fetchedAt,
  }
}

/**
 * Fetches latest GitHub Release metadata with a 15-minute localStorage cache,
 * request timeout, and stale-cache fallback on rate limits or network failures.
 */
export function fetchLatestGitHubRelease(
  repositoryUrl?: string,
  options?: { forceRefresh?: boolean },
): Promise<GitHubReleaseInfo | null> {
  const repoInfo = parseGitHubRepo(repositoryUrl)
  if (!repoInfo) return Promise.resolve(null)

  const slug = `${repoInfo.owner}/${repoInfo.repo}`
  const storageKey = `${CACHE_PREFIX}${slug}`

  if (!options?.forceRefresh) {
    const freshCache = readCachedRelease(storageKey)
    if (freshCache) return Promise.resolve(freshCache)

    const inflight = memoryCache.get(slug)
    if (inflight) return inflight.promise
  }

  const staleCache = options?.forceRefresh
    ? null
    : readCachedRelease(storageKey, { allowStale: true })
  const token = Symbol(slug)
  const request = (async (): Promise<GitHubReleaseInfo | null> => {
    try {
      const response = await fetch(`https://api.github.com/repos/${slug}/releases/latest`, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: createTimeoutSignal(RELEASE_FETCH_TIMEOUT_MS),
      })
      if (!response.ok) return staleCache
      const raw = (await response.json()) as RawGitHubRelease
      const mapped = mapRawGitHubRelease(raw)
      if (mapped) {
        writeCachedRelease(storageKey, mapped)
        return mapped
      }
      return staleCache
    } catch {
      return staleCache
    } finally {
      if (memoryCache.get(slug)?.token === token) {
        memoryCache.delete(slug)
      }
    }
  })()

  memoryCache.set(slug, { token, promise: request })
  return request
}

export function findAndroidVariants(release: GitHubReleaseInfo | null): GitHubReleaseAsset[] {
  if (!release) return []
  return release.assets.filter((asset) => asset.name.toLowerCase().endsWith('.apk'))
}

export function formatApkVariantLabel(fileName: string): string {
  const lower = fileName.toLowerCase()
  if (lower.includes('arm64-v8a')) return 'arm64-v8a'
  if (lower.includes('armeabi-v7a')) return 'armeabi-v7a'
  if (lower.includes('x86_64')) return 'x86_64'
  if (lower.includes('x86')) return 'x86'
  return fileName.replace(/\.apk$/i, '')
}

export function findReleaseAsset(
  release: GitHubReleaseInfo | null,
  fileName: string,
  platform?: 'android' | 'windows',
): GitHubReleaseAsset | null {
  if (!release) return null
  const lowerTarget = fileName.toLowerCase()
  const exact = release.assets.find((asset) => asset.name.toLowerCase() === lowerTarget)
  if (exact) return exact

  // Fallback smart matching when a new release changes asset filenames.
  if (platform === 'android') {
    const apks = release.assets.filter((asset) => asset.name.toLowerCase().endsWith('.apk'))
    if (apks.length === 0) return null
    return (
      apks.find((asset) => !/(arm64|armeabi|x86|x64)/i.test(asset.name)) ??
      apks.find((asset) => /arm64/i.test(asset.name)) ??
      apks[0]
    )
  }

  if (platform === 'windows') {
    return (
      release.assets.find((asset) => asset.name.toLowerCase().endsWith('.msi')) ??
      release.assets.find((asset) => asset.name.toLowerCase().endsWith('.exe')) ??
      release.assets.find(
        (asset) => /win/i.test(asset.name) && asset.name.toLowerCase().endsWith('.zip'),
      ) ??
      null
    )
  }

  return null
}

export function formatReleaseDate(isoDate: string | null | undefined, lang: 'vi' | 'en'): string | null {
  if (!isoDate) return null
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return null
  try {
    return new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

export function summarizeReleaseNotes(body: string, maxLines = 10): string[] {
  if (!body.trim()) return []
  return body
    .split(/\r?\n/)
    .map((line) => line.replace(/^#+\s*/, '').replace(/^[-*]\s*/, '• ').trim())
    .filter(Boolean)
    .slice(0, maxLines)
}
