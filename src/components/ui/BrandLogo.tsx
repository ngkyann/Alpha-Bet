interface BrandLogoProps {
  className?: string
  highRes?: boolean
}

export function BrandLogo({ className = 'brand-logo', highRes = false }: BrandLogoProps) {
  return (
    <img
      src={highRes ? '/assets/images/alpha-bet-logo.png' : '/assets/images/alpha-bet-logo-192.png'}
      alt=""
      aria-hidden="true"
      className={className}
      decoding="async"
    />
  )
}
