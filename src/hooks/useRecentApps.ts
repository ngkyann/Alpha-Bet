import { useCallback, useState } from 'react'
import {
  clearRecentAppIds,
  readRecentAppIds,
  recordRecentAppId,
} from '../services/recentApps'

export function useRecentApps() {
  const [recentIds, setRecentIds] = useState<string[]>(readRecentAppIds)

  const recordRecent = useCallback((appId: string) => {
    setRecentIds(recordRecentAppId(appId))
  }, [])

  const clearRecent = useCallback(() => {
    clearRecentAppIds()
    setRecentIds([])
  }, [])

  return { recentIds, recordRecent, clearRecent }
}
