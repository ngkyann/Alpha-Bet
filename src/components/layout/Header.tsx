import { useRef, type MouseEvent } from 'react'
import { Settings } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'
import { useLanguage } from '../../hooks/useLanguage'
import { useOverlay } from '../../hooks/useOverlay'
import { usePreferences } from '../../hooks/usePreferences'
import { useToast } from '../../hooks/useToast'
import { BrandLogo } from '../ui/BrandLogo'

const AURORA_TAP_COUNT = 5
const AURORA_TAP_WINDOW_MS = 2500

export function Header() {
  const { t } = useLanguage()
  const { accent, setAccent } = usePreferences()
  const { openSettings } = useOverlay()
  const { showToast } = useToast()
  const { pathname } = useLocation()
  const tapTimesRef = useRef<number[]>([])

  const activeTab = pathname === '/about' ? 'about' : 'directory'

  const navItems = [
    { to: '/', label: t.nav.directory, id: 'directory' as const },
    { to: '/about', label: t.nav.about, id: 'about' as const },
  ] as const

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const now = Date.now()
    const recent = [...tapTimesRef.current.filter((time) => now - time < AURORA_TAP_WINDOW_MS), now]
    tapTimesRef.current = recent

    if (recent.length >= AURORA_TAP_COUNT) {
      event.preventDefault()
      tapTimesRef.current = []
      const next = accent === 'aurora' ? 'indigo' : 'aurora'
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
            className="nav-links"
            data-active={activeTab}
            aria-label={t.nav.primaryNavLabel}
          >
            <span className="nav-slider" aria-hidden="true" />
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="settings-trigger-btn"
            onClick={openSettings}
            aria-label={t.settings.dialogLabel}
            title={`${t.settings.button} (Ctrl+,)`}
          >
            <Settings size={16} aria-hidden="true" />
            <span className="settings-trigger-label">{t.settings.button}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
