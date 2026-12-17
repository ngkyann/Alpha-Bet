import { useId } from 'react'

interface BrandLogoProps {
  className?: string
}

export function BrandLogo({ className = 'brand-logo' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '')
  const bgId = `${uid}-bg`
  const glowId = `${uid}-glow`
  const alphaId = `${uid}-alpha`
  const slashId = `${uid}-slash`

  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#252c40" />
          <stop offset="100%" stopColor="#131722" />
        </linearGradient>
        <radialGradient
          id={glowId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(16 14) rotate(45) scale(46)"
        >
          <stop offset="0%" stopColor="#7c8cff" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#7c8cff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={alphaId} x1="18" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c4ceff" />
        </linearGradient>
        <linearGradient id={slashId} x1="14" y1="50" x2="50" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9aa8ff" />
          <stop offset="55%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${glowId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.5"
      />
      <path
        d="M31.5 21.5C24.8 21.5 19.5 26.6 19.5 33.2C19.5 39.6 24.4 44.3 30.8 44.3C36.6 44.3 40.3 40.4 41.7 35.8C42.9 40.4 45.2 43.7 48.6 44.1C47.3 40.5 46.2 35.6 44.9 30.7C43.1 24.5 38.1 21.5 31.5 21.5ZM31.3 38.7C27.9 38.7 25.3 36.3 25.3 33C25.3 29.7 27.9 27.1 31.4 27.1C35.1 27.1 37.5 29.6 37.5 33C37.5 36.4 35 38.7 31.3 38.7Z"
        fill={`url(#${alphaId})`}
      />
      <path
        d="M15.4 48.8L46.4 15.2L49.2 15.8L20.1 48.4L15.4 48.8Z"
        fill={`url(#${slashId})`}
      />
    </svg>
  )
}
