import type { MouseEvent } from 'react'
import { Star } from 'lucide-react'
import { useFavorites } from '../../hooks/useFavorites'
import { useLanguage } from '../../hooks/useLanguage'
import { useToast } from '../../hooks/useToast'
import { triggerHaptic } from '../../services/haptics'
import type { GreekApp } from '../../types/app'

interface FavoriteButtonProps {
  app: GreekApp
  size?: 'sm' | 'md'
  showLabel?: boolean
  className?: string
}

export function FavoriteButton({
  app,
  size = 'sm',
  showLabel = false,
  className = '',
}: FavoriteButtonProps) {
  const { t } = useLanguage()
  const { showToast } = useToast()
  const { isFavorite, toggleFavorite } = useFavorites()
  const active = isFavorite(app.id)

  const label = active ? t.favorites.removeAria(app.name) : t.favorites.addAria(app.name)

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    const added = toggleFavorite(app.id)
    triggerHaptic(added ? 10 : 6)
    showToast(added ? t.favorites.addedToast(app.name) : t.favorites.removedToast(app.name), 'info')
  }

  if (showLabel) {
    return (
      <button
        type="button"
        className={`btn btn-secondary ${size === 'sm' ? 'btn-sm' : ''} fav-pill-btn ${active ? 'is-active' : ''} ${className}`.trim()}
        onClick={handleClick}
        aria-pressed={active}
        aria-label={label}
        title={label}
      >
        <Star size={14} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
        <span>{active ? t.favorites.saved : t.favorites.save}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      className={`fav-icon-btn ${size === 'md' ? 'is-md' : ''} ${active ? 'is-active' : ''} ${className}`.trim()}
      onClick={handleClick}
      aria-pressed={active}
      aria-label={label}
      title={label}
    >
      <Star size={size === 'md' ? 17 : 15} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  )
}
