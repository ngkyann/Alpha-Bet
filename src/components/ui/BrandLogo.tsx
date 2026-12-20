interface BrandLogoProps {
  className?: string
  highRes?: boolean
}

export function BrandLogo({ className = 'brand-logo', highRes = false }: BrandLogoProps) {
  const webpSrc = highRes
    ? '/assets/images/alpha-bet-logo.webp'
    : '/assets/images/alpha-bet-logo-192.webp'
  const pngSrc = highRes
    ? '/assets/images/alpha-bet-logo.png'
    : '/assets/images/alpha-bet-logo-192.png'

  return (
    <picture className="brand-logo-picture">
      <source srcSet={webpSrc} type="image/webp" />
      <img src={pngSrc} alt="" aria-hidden="true" className={className} decoding="async" />
    </picture>
  )
}
