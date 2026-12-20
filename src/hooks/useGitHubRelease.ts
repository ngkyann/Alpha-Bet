import { useEffect, useState } from 'react'
import {
  fetchLatestGitHubRelease,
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
  }, [repositoryUrl])

  if (!repositoryUrl) {
    return { release: null, loading: false }
  }

  if (state && state.repositoryUrl === repositoryUrl) {
    return { release: state.data, loading: !state.loaded }
  }

  return { release: null, loading: true }
}
