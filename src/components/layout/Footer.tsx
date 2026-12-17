import { Link } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'
import { useLanguage } from '../../hooks/useLanguage'

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <Link to="/" className="footer-brand">
          <span className="footer-mark" aria-hidden="true">
            {SITE_META.brandMark}
          </span>
          <span>{SITE_META.brandName}</span>
        </Link>
        <p className="footer-tagline">{t.footer.tagline}</p>
        <span className="footer-copy">{t.footer.copyright}</span>
      </div>
    </footer>
  )
}
