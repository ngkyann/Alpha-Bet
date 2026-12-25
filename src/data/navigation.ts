import versionRaw from '../../Version?raw'

export const APP_VERSION = versionRaw.trim() || '1.0.0'

export const SITE_META = {
  brandName: 'Alpha-Bet',
  version: APP_VERSION,
  siteUrl: 'https://alpha-bet.pages.dev',
  repositoryUrl: 'https://github.com/ngkyann/Alpha-Bet',
} as const
