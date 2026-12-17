import rawAppsManifest from '../../manifest/apps.json'
import type { AppsManifest } from '../types/manifest'

/**
 * Returns the canonical application manifest from `/manifest/apps.json`.
 */
export function getAppsManifest(): AppsManifest {
  return rawAppsManifest as AppsManifest
}
