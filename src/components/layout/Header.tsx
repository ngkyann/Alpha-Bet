import { NavLink, Link } from 'react-router-dom'
import { NAV_ITEMS, SITE_META } from '../../data/navigation'
import { ThemeToggle } from '../ui/ThemeToggle'

export function Header() {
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
          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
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
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
