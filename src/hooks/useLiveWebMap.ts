import { useEffect, useMemo, useState } from 'react'
import { probeWebApp, subscribeProbeUpdates } from '../services/appRegistry'
import type { GreekApp, WebBuildInfo } from '../types/app'

/**
 * Probes web builds for the provided applications and updates state incrementally
 * as each request resolves (avoiding stalling the whole list on one slow app).
 */
export function useLiveWebMap(apps: readonly GreekApp[]): Record<string, WebBuildInfo> {
  const [liveWebMap, setLiveWebMap] = useState<Record<string, WebBuildInfo>>({})
  const [probeRevision, setProbeRevision] = useState(0)

  const appIdsKey = apps.map((app) => app.id).join(',')

  useEffect(() => {
    return subscribeProbeUpdates(() => {
      setProbeRevision((count) => count + 1)
    })
  }, [])

  useEffect(() => {
    if (!appIdsKey) return
    let cancelled = false

    for (const app of apps) {
      probeWebApp(app).then((info) => {
        if (cancelled) return
        setLiveWebMap((prev) => {
          const current = prev[app.id]
          if (
            current &&
            current.status === info.status &&
            current.version === info.version &&
            current.buildNumber === info.buildNumber &&
            current.description === info.description &&
            current.iconUrl === info.iconUrl
          ) {
            return prev
          }
          return { ...prev, [app.id]: info }
        })
      })
    }

    return () => {
      cancelled = true
    }
    // `appIdsKey` stably tracks the set of apps to probe across renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appIdsKey, probeRevision])

  return useMemo(() => {
    const activeIds = new Set(appIdsKey ? appIdsKey.split(',') : [])
    const keys = Object.keys(liveWebMap)
    if (keys.every((id) => activeIds.has(id))) {
      return liveWebMap
    }
    const filtered: Record<string, WebBuildInfo> = {}
    for (const id of keys) {
      if (activeIds.has(id)) {
        filtered[id] = liveWebMap[id]
      }
    }
    return filtered
  }, [appIdsKey, liveWebMap])
}
