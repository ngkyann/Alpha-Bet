import { Link } from 'react-router-dom'
import { SITE_META } from '../../data/navigation'
import { useLanguage } from '../../hooks/useLanguage'
import { BrandLogo } from '../ui/BrandLogo'

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <Link to="/" className="footer-brand">
          <BrandLogo className="footer-logo" />
          <span>{SITE_META.brandName}</span>
        </Link>
        <p className="footer-tagline">{t.footer.tagline}</p>
        <span className="footer-copy">
          {t.footer.copyright} · v{SITE_META.version}
        </span>
      </div>
    </footer>
  )
}
