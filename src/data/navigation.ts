export interface NavItem {
  to: string
  label: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Directory' },
  { to: '/about', label: 'About' },
]

export const SITE_META = {
  brandName: 'Alpha-Bet',
  brandMark: 'α',
  tagline: 'Central hub for discovering, launching, and downloading applications in the Alpha ecosystem.',
  copyright: '© 2026 Alpha-Bet',
} as const
