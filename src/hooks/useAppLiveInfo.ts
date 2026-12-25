import { useEffect, useState } from 'react'
import {
  getDirectDownloadArtifact,
  probeDownloadArtifact,
  probeWebApp,
} from '../services/appRegistry'
import { subscribeReleaseUpdates } from '../services/githubReleases'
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
  const [revision, setRevision] = useState(0)

  const shouldProbe = Boolean(app && app.available && app.platforms.includes('web'))

  useEffect(() => {
    return subscribeReleaseUpdates(() => {
      setRevision((count) => count + 1)
    })
  }, [])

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
  }, [app, revision, shouldProbe])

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
  const [revision, setRevision] = useState(0)
  const requestKey = app ? `${app.id}:${platform}` : ''
  const directArtifact = app ? getDirectDownloadArtifact(app, platform) : null
  const hasDirectArtifact = directArtifact !== null

  useEffect(() => {
    return subscribeReleaseUpdates(() => {
      setRevision((count) => count + 1)
    })
  }, [])

  useEffect(() => {
    if (!app || hasDirectArtifact) return
    let cancelled = false

    probeDownloadArtifact(app, platform).then((result) => {
      if (!cancelled) {
        setState({ key: `${app.id}:${platform}`, result })
      }
    })

    return () => {
      cancelled = true
    }
  }, [app, hasDirectArtifact, platform, revision])

  if (!app) return null
  if (directArtifact) return directArtifact
  if (state && state.key === requestKey) {
    return state.result
  }
  return null
}
