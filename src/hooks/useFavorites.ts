import { useCallback, useEffect, useState } from 'react'
import {
  clearFavoriteIds,
  readFavoriteIds,
  subscribeFavorites,
  toggleFavoriteId,
} from '../services/favorites'

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavoriteIds)

  useEffect(() => {
    return subscribeFavorites(setFavoriteIds)
  }, [])

  const isFavorite = useCallback(
    (appId: string) => favoriteIds.includes(appId.toLowerCase()),
    [favoriteIds],
  )

  const toggleFavorite = useCallback((appId: string) => {
    const result = toggleFavoriteId(appId)
    setFavoriteIds(result.ids)
    return result.added
  }, [])

  const clearFavorites = useCallback(() => {
    clearFavoriteIds()
    setFavoriteIds([])
  }, [])

  return { favoriteIds, isFavorite, toggleFavorite, clearFavorites }
}
