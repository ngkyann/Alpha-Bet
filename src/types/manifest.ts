export type ManifestDownloadValue = boolean | string

export interface ManifestDownloads {
  android?: ManifestDownloadValue
  windows?: ManifestDownloadValue
}

export interface ManifestAppEntry {
  name: string
  version: string
  repository?: string
  web?: boolean
  webTag?: string
  description?: string
  downloads?: ManifestDownloads
}

export type AppsManifest = Record<string, ManifestAppEntry>

export interface LiveVersionInfo {
  app_name?: string
  version?: string
  build_number?: string
  package_name?: string
}

export interface LiveWebManifest {
  name?: string
  short_name?: string
  description?: string
  icons?: Array<{
    src: string
    sizes?: string
    type?: string
  }>
}
