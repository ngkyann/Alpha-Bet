import { useEffect, useState } from 'react'
import {
  fetchLatestGitHubRelease,
  subscribeReleaseUpdates,
  type GitHubReleaseInfo,
} from '../services/githubReleases'

interface ReleaseState {
  repositoryUrl: string
  data: GitHubReleaseInfo | null
  loaded: boolean
}

export function useGitHubRelease(repositoryUrl?: string): {
  release: GitHubReleaseInfo | null
  loading: boolean
} {
  const [state, setState] = useState<ReleaseState | null>(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    return subscribeReleaseUpdates(() => {
      setRevision((count) => count + 1)
    })
  }, [])

  useEffect(() => {
    if (!repositoryUrl) return
    let cancelled = false

    fetchLatestGitHubRelease(repositoryUrl).then((data) => {
      if (!cancelled) {
        setState({ repositoryUrl, data, loaded: true })
      }
    })

    return () => {
      cancelled = true
    }
  }, [repositoryUrl, revision])

  if (!repositoryUrl) {
    return { release: null, loading: false }
  }

  if (state && state.repositoryUrl === repositoryUrl) {
    return { release: state.data, loading: !state.loaded }
  }

  return { release: null, loading: true }
}
