import { Link, NavLink } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'
import { useLanguage } from '../../hooks/useLanguage'
import { LanguageToggle } from '../ui/LanguageToggle'
import { ThemeToggle } from '../ui/ThemeToggle'

export function Header() {
  const { t } = useLanguage()

  const navItems = [
    { to: '/', label: t.nav.directory },
    { to: '/about', label: t.nav.about },
  ] as const

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            {SITE_META.brandMark}
          </span>
          <span className="brand-name">{SITE_META.brandName}</span>
        </Link>

        <div className="topbar-right">
          <nav className="nav-links" aria-label={t.nav.primaryNavLabel}>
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
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
