import { useCallback, useEffect, useState } from 'react'
import {
  clearRecentAppIds,
  readRecentAppIds,
  recordRecentAppId,
  subscribeRecentApps,
} from '../services/recentApps'

export function useRecentApps() {
  const [recentIds, setRecentIds] = useState<string[]>(readRecentAppIds)

  useEffect(() => {
    return subscribeRecentApps(setRecentIds)
  }, [])

  const recordRecent = useCallback((appId: string) => {
    setRecentIds(recordRecentAppId(appId))
  }, [])

  const clearRecent = useCallback(() => {
    clearRecentAppIds()
    setRecentIds([])
  }, [])

  return { recentIds, recordRecent, clearRecent }
}
