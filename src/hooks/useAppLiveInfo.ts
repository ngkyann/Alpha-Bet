import { useEffect, useState } from 'react'
import { probeDownloadArtifact, probeWebApp } from '../services/appRegistry'
import type { DownloadArtifactInfo, DownloadPlatform, GreekApp, WebBuildInfo } from '../types/app'

interface WebBuildState {
  appId: string
  result: WebBuildInfo
}

interface DownloadState {
  key: string
  result: DownloadArtifactInfo
}

export function useWebBuildInfo(app?: GreekApp): WebBuildInfo | null {
  const [state, setState] = useState<WebBuildState | null>(null)

  const shouldProbe = Boolean(app && app.available && app.platforms.includes('web'))

  useEffect(() => {
    if (!app || !shouldProbe) return
    let cancelled = false

    probeWebApp(app).then((result) => {
      if (!cancelled) {
        setState({ appId: app.id, result })
      }
    })

    return () => {
      cancelled = true
    }
  }, [app, shouldProbe])

  if (!app) return null
  if (!app.available || !app.platforms.includes('web')) {
    return { status: 'unavailable' }
  }
  if (state && state.appId === app.id) {
    return state.result
  }
  return null
}

export function useDownloadArtifactInfo(
  app: GreekApp | undefined,
  platform: DownloadPlatform,
): DownloadArtifactInfo | null {
  const [state, setState] = useState<DownloadState | null>(null)
  const requestKey = app ? `${app.id}:${platform}` : ''

  useEffect(() => {
    if (!app) return
    let cancelled = false

    probeDownloadArtifact(app, platform).then((result) => {
      if (!cancelled) {
        setState({ key: `${app.id}:${platform}`, result })
      }
    })

    return () => {
      cancelled = true
    }
  }, [app, platform])

  if (!app) return null
  if (state && state.key === requestKey) {
    return state.result
  }
  return null
}
