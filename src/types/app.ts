export type Platform = 'web' | 'android' | 'windows'
export type DownloadPlatform = 'android' | 'windows'
export type ThemeMode = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'
export type DirectoryFilter = 'all' | 'available' | Platform
export type WebBuildStatus = 'checking' | 'live' | 'pending' | 'unavailable'
export type DownloadStatus = 'checking' | 'ready' | 'pending' | 'unavailable'
export type DeviceOS = 'android' | 'windows' | 'ios' | 'macos' | 'linux' | 'unknown'

export interface GreekLetterBase {
  id: string
  name: string
  symbol: string
  lowercase: string
  order: number
}

export interface GreekApp extends GreekLetterBase {
  available: boolean
  version?: string
  repository?: string
  description?: string
  platforms: Platform[]
  downloadUrls: Partial<Record<DownloadPlatform, string>>
}

export interface WebBuildInfo {
  status: Exclude<WebBuildStatus, 'checking'>
  version?: string
  buildNumber?: string
  description?: string
  iconUrl?: string
}

export interface DownloadArtifactInfo {
  status: Exclude<DownloadStatus, 'checking'>
  url?: string
  fileName: string
  sizeBytes?: number
}

export interface DeviceContext {
  os: DeviceOS
  isTouchDevice: boolean
  preferredLabel: string
}
