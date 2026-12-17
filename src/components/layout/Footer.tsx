import { Link } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <Link to="/" className="footer-brand">
          <span className="footer-mark" aria-hidden="true">
            {SITE_META.brandMark}
          </span>
          <span>{SITE_META.brandName}</span>
        </Link>
        <p className="footer-tagline">{SITE_META.tagline}</p>
        <span className="footer-copy">{SITE_META.copyright}</span>
      </div>
    </footer>
  )
}
