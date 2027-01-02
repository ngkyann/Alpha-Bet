import { useRef, type MouseEvent } from 'react'
import { Moon, Settings, Star, Sun } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'
import { useFavorites } from '../../hooks/useFavorites'
import { useLanguage } from '../../hooks/useLanguage'
import { useOverlay } from '../../hooks/useOverlay'
import { usePreferences } from '../../hooks/usePreferences'
import { useToast } from '../../hooks/useToast'
import { formatShortcut, getPrimaryModLabel } from '../../services/shortcutUtils'
import { BrandLogo } from '../ui/BrandLogo'

const AURORA_TAP_COUNT = 5
const AURORA_TAP_WINDOW_MS = 2500

export function Header() {
  const { t } = useLanguage()
  const { accent, setAccent, resolvedTheme, setTheme, favToggleShortcut } = usePreferences()
  const { openSettings } = useOverlay()
  const { showToast } = useToast()
  const { favoriteIds } = useFavorites()
  const { pathname } = useLocation()
  const tapTimesRef = useRef<number[]>([])

  const isDark = resolvedTheme === 'dark'
  const themeToggleLabel = isDark ? t.theme.switchToLight : t.theme.switchToDark

  const handleThemeToggle = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  const activeTab =
    pathname === '/about' ? 'about' : pathname === '/favorites' ? 'favorites' : 'directory'
  const favShortcutText = formatShortcut(favToggleShortcut)

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now()
    const recent = [...tapTimesRef.current.filter((time) => now - time < AURORA_TAP_WINDOW_MS), now]
    tapTimesRef.current = recent

    if (recent.length >= AURORA_TAP_COUNT) {
      event.preventDefault()
      tapTimesRef.current = []
      const next = accent === 'aurora' ? 'neptune' : 'aurora'
      setAccent(next)
      showToast(next === 'aurora' ? t.accent.auroraUnlocked : t.accent.auroraDisabled, 'info')
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand" onClick={handleBrandClick}>
          <BrandLogo className="brand-logo" />
          <span className="brand-name">{SITE_META.brandName}</span>
        </Link>

        <div className="topbar-right">
          <nav
            className="nav-links cols-3"
            data-active={activeTab}
            aria-label={t.nav.primaryNavLabel}
          >
            <span className="nav-slider" aria-hidden="true" />
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t.nav.directory}
            </NavLink>
            <NavLink
              to="/favorites"
              className={({ isActive }) => `nav-link nav-link-fav ${isActive ? 'is-active' : ''}`}
              aria-label={t.nav.favorites}
              title={`${t.nav.favorites} (${favShortcutText})`}
            >
              <Star
                size={13}
                fill={favoriteIds.length > 0 ? 'currentColor' : 'none'}
                className="nav-fav-icon"
                aria-hidden="true"
              />
              <span className="nav-fav-label">{t.nav.favorites}</span>
              {favoriteIds.length > 0 && (
                <span className="nav-fav-count">{favoriteIds.length}</span>
              )}
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t.nav.about}
            </NavLink>
          </nav>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={handleThemeToggle}
            aria-label={themeToggleLabel}
            title={themeToggleLabel}
          >
            {isDark ? (
              <Moon size={16} aria-hidden="true" />
            ) : (
              <Sun size={16} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="settings-trigger-btn"
            onClick={openSettings}
            aria-label={t.settings.dialogLabel}
            title={`${t.settings.button} (${getPrimaryModLabel()}+,)`}
          >
            <Settings size={16} aria-hidden="true" />
            <span className="settings-trigger-label">{t.settings.button}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
