import { GREEK_ALPHABET } from '../data/alphabet'
import type { Translations } from '../i18n/translations'
import type {
  DeviceContext,
  DeviceOS,
  DownloadArtifactInfo,
  DownloadPlatform,
  GreekApp,
  Platform,
  WebBuildInfo,
} from '../types/app'
import type { LiveVersionInfo, LiveWebManifest, ManifestAppEntry } from '../types/manifest'
import { getAppsManifest } from './manifest'

const manifest = getAppsManifest()

function resolvePlatforms(entry?: ManifestAppEntry): Platform[] {
  if (!entry) return []
  const platforms: Platform[] = []
  if (entry.web) platforms.push('web')
  if (entry.downloads?.android) platforms.push('android')
  if (entry.downloads?.windows) platforms.push('windows')
  return platforms
}

function resolveDownloadUrls(entry?: ManifestAppEntry): Partial<Record<DownloadPlatform, string>> {
  if (!entry?.downloads) return {}
  const urls: Partial<Record<DownloadPlatform, string>> = {}
  if (typeof entry.downloads.android === 'string') {
    urls.android = entry.downloads.android
  }
  if (typeof entry.downloads.windows === 'string') {
    urls.windows = entry.downloads.windows
  }
  return urls
}

function resolveDescription(entry: ManifestAppEntry, platforms: Platform[]): string {
  if (entry.description) return entry.description
  if (platforms.length === 1 && platforms[0] === 'android') {
    return 'Android application package (.apk) in the Alpha ecosystem.'
  }
  if (platforms.length === 1 && platforms[0] === 'web') {
    return 'Web application in the Alpha ecosystem.'
  }
  return 'Multi-platform application in the Alpha ecosystem.'
}

export const APPS: readonly GreekApp[] = GREEK_ALPHABET.map((letter) => {
  const entry = manifest[letter.id]
  if (!entry) {
    return {
      ...letter,
      available: false,
      platforms: [],
      downloadUrls: {},
    }
  }

  const platforms = resolvePlatforms(entry)

  return {
    ...letter,
    name: entry.name || letter.name,
    available: true,
    version: entry.version,
    repository: entry.repository,
    description: resolveDescription(entry, platforms),
    platforms,
    downloadUrls: resolveDownloadUrls(entry),
  }
})

export const AVAILABLE_APPS: readonly GreekApp[] = APPS.filter((app) => app.available)

export function getAppById(appId: string): GreekApp | undefined {
  return APPS.find((item) => item.id === appId.toLowerCase())
}

export function formatOrder(order: number): string {
  return order.toString().padStart(2, '0')
}

export function getPlatformLabel(platform: Platform): string {
  if (platform === 'web') return 'Web'
  if (platform === 'android') return 'Android'
  return 'Windows'
}

function getDefaultDownloadFile(appId: string, platform: DownloadPlatform): string {
  return platform === 'android' ? `${appId}.apk` : `${appId}-windows.zip`
}

export function getDownloadFileName(app: GreekApp, platform: DownloadPlatform): string {
  const configuredUrl = app.downloadUrls[platform]
  if (configuredUrl) {
    const cleanPath = configuredUrl.split('?')[0].split('#')[0]
    const lastSegment = cleanPath.split('/').pop()
    if (lastSegment) return lastSegment
  }
  return getDefaultDownloadFile(app.id, platform)
}

export function getDirectDownloadArtifact(
  app: GreekApp,
  platform: DownloadPlatform,
): DownloadArtifactInfo | null {
  const fileName = getDownloadFileName(app, platform)
  if (!app.available || !app.platforms.includes(platform)) {
    return { status: 'unavailable', fileName }
  }

  const explicitUrl = app.downloadUrls[platform]
  if (explicitUrl && /^https?:\/\//i.test(explicitUrl)) {
    return { status: 'ready', url: explicitUrl, fileName }
  }

  return null
}

/**
 * Returns the static entry URL for an app's mounted Flutter Web build.
 * In Vite dev mode `/app/<id>/index.html` bypasses SPA fallback; in production
 * static hosting `/app/<id>/` serves `index.html` directly.
 */
export function getWebLaunchHref(appId: string): string {
  return import.meta.env.DEV ? `/app/${appId}/index.html` : `/app/${appId}/`
}

const webBuildCache = new Map<string, { token: symbol; promise: Promise<WebBuildInfo> }>()
const downloadCache = new Map<string, { token: symbol; promise: Promise<DownloadArtifactInfo> }>()
const probeListeners = new Set<() => void>()

export function subscribeProbeUpdates(listener: () => void): () => void {
  probeListeners.add(listener)
  return () => {
    probeListeners.delete(listener)
  }
}

export function clearProbeCaches(): void {
  webBuildCache.clear()
  downloadCache.clear()
  for (const listener of probeListeners) {
    listener()
  }
}

const PROBE_TIMEOUT_MS = 10_000

function createTimeoutSignal(timeoutMs: number): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs)
  }
  return undefined
}

async function fetchJsonSafely<T>(url: string): Promise<{ data: T | null; definitive: boolean }> {
  try {
    const response = await fetch(url, {
      cache: 'no-cache',
      signal: createTimeoutSignal(PROBE_TIMEOUT_MS),
    })
    if (response.status === 404) {
      return { data: null, definitive: true }
    }
    const contentType = response.headers.get('content-type') ?? ''
    if (!response.ok) {
      return { data: null, definitive: false }
    }
    if (!contentType.includes('application/json')) {
      // SPA fallback returned HTML instead of JSON.
      return { data: null, definitive: true }
    }
    return { data: (await response.json()) as T, definitive: true }
  } catch {
    return { data: null, definitive: false }
  }
}

/**
 * Probes `/app/<id>/version.json` (and `manifest.json` when present) to verify
 * whether a real web build is hosted instead of falling back to the React SPA.
 * Transient network errors are not permanently cached.
 */
export function probeWebApp(app: GreekApp): Promise<WebBuildInfo> {
  if (!app.available || !app.platforms.includes('web')) {
    return Promise.resolve({ status: 'unavailable' })
  }

  const cached = webBuildCache.get(app.id)
  if (cached) return cached.promise

  const token = Symbol(app.id)
  const promise = (async (): Promise<WebBuildInfo> => {
    const versionRes = await fetchJsonSafely<LiveVersionInfo>(`/app/${app.id}/version.json`)
    if (!versionRes.data || (!versionRes.data.version && !versionRes.data.app_name)) {
      if (!versionRes.definitive && webBuildCache.get(app.id)?.token === token) {
        webBuildCache.delete(app.id)
      }
      return { status: 'pending' }
    }
    const versionInfo = versionRes.data

    const manifestRes = await fetchJsonSafely<LiveWebManifest>(`/app/${app.id}/manifest.json`)
    const webManifest = manifestRes.data
    const firstIcon = webManifest?.icons?.[0]?.src
    const iconUrl = firstIcon ? `/app/${app.id}/${firstIcon.replace(/^\.?\//, '')}` : undefined

    return {
      status: 'live',
      version: versionInfo.version ?? app.version,
      buildNumber: versionInfo.build_number,
      description: webManifest?.description ?? app.description,
      iconUrl,
    }
  })()

  webBuildCache.set(app.id, { token, promise })
  return promise
}

/**
 * Probes whether an actual binary/archive artifact exists for download rather
 * than letting SPA `_redirects` serve `index.html` with HTTP 200.
 * Transient network errors are not permanently cached.
 */
export function probeDownloadArtifact(
  app: GreekApp,
  platform: DownloadPlatform,
): Promise<DownloadArtifactInfo> {
  const direct = getDirectDownloadArtifact(app, platform)
  if (direct) {
    return Promise.resolve(direct)
  }

  const fileName = getDownloadFileName(app, platform)
  const targetUrl = app.downloadUrls[platform] || `/downloads/${app.id}/${fileName}`
  const cacheKey = `${app.id}:${platform}:${targetUrl}`
  const cached = downloadCache.get(cacheKey)
  if (cached) return cached.promise

  const token = Symbol(cacheKey)
  const promise = (async (): Promise<DownloadArtifactInfo> => {
    try {
      const response = await fetch(targetUrl, {
        method: 'HEAD',
        cache: 'no-cache',
        signal: createTimeoutSignal(PROBE_TIMEOUT_MS),
      })
      const contentType = (response.headers.get('content-type') ?? '').toLowerCase()
      if (!response.ok || contentType.includes('text/html')) {
        if (
          response.status !== 404 &&
          !contentType.includes('text/html') &&
          downloadCache.get(cacheKey)?.token === token
        ) {
          downloadCache.delete(cacheKey)
        }
        return { status: 'pending', fileName }
      }
      const rawLength = response.headers.get('content-length')
      const sizeBytes = rawLength ? Number.parseInt(rawLength, 10) : undefined
      return {
        status: 'ready',
        url: targetUrl,
        fileName,
        sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : undefined,
      }
    } catch {
      if (downloadCache.get(cacheKey)?.token === token) {
        downloadCache.delete(cacheKey)
      }
      return { status: 'pending', fileName }
    }
  })()

  downloadCache.set(cacheKey, { token, promise })
  return promise
}

export function detectDeviceContext(): DeviceContext {
  if (typeof navigator === 'undefined') {
    return { os: 'unknown', isTouchDevice: false }
  }

  const ua = navigator.userAgent.toLowerCase()
  const navWithUAData = navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } }
  const uaPlatform = (navWithUAData.userAgentData?.platform ?? '').toLowerCase()

  let os: DeviceOS = 'unknown'
  if (ua.includes('android') || uaPlatform.includes('android')) {
    os = 'android'
  } else if (
    ua.includes('iphone') ||
    ua.includes('ipad') ||
    ua.includes('ipod') ||
    (ua.includes('mac') && navigator.maxTouchPoints > 1)
  ) {
    os = 'ios'
  } else if (ua.includes('win') || uaPlatform.includes('win')) {
    os = 'windows'
  } else if (ua.includes('mac') || uaPlatform.includes('mac')) {
    os = 'macos'
  } else if (ua.includes('linux')) {
    os = 'linux'
  }

  const isTouchDevice =
    Boolean(navWithUAData.userAgentData?.mobile) ||
    (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches)

  return { os, isTouchDevice }
}

export function getRecommendedTarget(
  app: GreekApp,
  device: DeviceContext,
  t?: Translations,
): string {
  if (device.os === 'android' && app.platforms.includes('android')) {
    if (app.platforms.includes('web')) {
      return t ? t.platforms.webOrAndroid : 'Web or Android APK'
    }
    return t ? t.platforms.androidDeviceRecommended : 'Android APK (your device)'
  }
  if (device.os === 'windows' && app.platforms.includes('windows')) {
    if (app.platforms.includes('web')) {
      return t ? t.platforms.webOrWindows : 'Web or Windows'
    }
    return getPlatformLabel('windows')
  }
  if (app.platforms.includes('web')) {
    return t ? t.platforms.webBrowser : 'Web browser'
  }
  if (app.platforms.length > 0) {
    const targets = app.platforms.map(getPlatformLabel).join(' · ')
    return t ? t.platforms.onlyTarget(targets) : `${targets} only`
  }
  return t ? t.platforms.notYetReleased : 'Not yet released'
}

export function getAppDescription(app: GreekApp, t: Translations): string {
  if (app.platforms.length === 1 && app.platforms[0] === 'android') {
    return t.descriptions.androidOnly
  }
  if (app.platforms.length === 1 && app.platforms[0] === 'web') {
    return t.descriptions.webOnly
  }
  return app.description ?? t.descriptions.multiPlatform
}

export function formatBytes(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index += 1
  }
  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`
}
