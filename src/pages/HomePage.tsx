import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Download, ExternalLink, Info, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AlphabetGrid } from '../components/alphabet/AlphabetGrid'
import { AlphabetSearch, type FilterChipOption } from '../components/alphabet/AlphabetSearch'
import { AppQuickSheet } from '../components/app/AppQuickSheet'
import { AppStatus } from '../components/app/AppStatus'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import {
  APPS,
  AVAILABLE_APPS,
  formatOrder,
  getPlatformLabel,
  getWebLaunchHref,
  probeWebApp,
} from '../services/appRegistry'
import type { DirectoryFilter, GreekApp, WebBuildInfo } from '../types/app'

export function HomePage() {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<DirectoryFilter>('all')
  const [inputFocused, setInputFocused] = useState(false)
  const [selectedApp, setSelectedApp] = useState<GreekApp | null>(null)
  const [liveWebMap, setLiveWebMap] = useState<Record<string, WebBuildInfo>>({})
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Probe live Flutter Web builds once so the hub reflects actual runtime state.
  useEffect(() => {
    let cancelled = false
    Promise.all(
      AVAILABLE_APPS.map(async (app) => {
        const info = await probeWebApp(app)
        return [app.id, info] as const
      }),
    ).then((entries) => {
      if (cancelled) return
      const next: Record<string, WebBuildInfo> = {}
      for (const [id, info] of entries) {
        next[id] = info
      }
      setLiveWebMap(next)
    })

    return () => {
      cancelled = true
    }
  }, [])

  // Global "/" shortcut focuses search; Escape clears or blurs when search is focused.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target as HTMLElement | null
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable)

      if (event.key === '/' && !isEditable && !selectedApp) {
        event.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
        return
      }

      if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        if (query) {
          setQuery('')
        } else {
          searchInputRef.current?.blur()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [query, selectedApp])

  const filterOptions = useMemo<FilterChipOption[]>(
    () => [
      { id: 'all', label: 'All', count: APPS.length },
      { id: 'available', label: 'Available', count: AVAILABLE_APPS.length },
      {
        id: 'web',
        label: 'Web',
        count: APPS.filter((app) => app.platforms.includes('web')).length,
      },
      {
        id: 'android',
        label: 'Android',
        count: APPS.filter((app) => app.platforms.includes('android')).length,
      },
      {
        id: 'windows',
        label: 'Windows',
        count: APPS.filter((app) => app.platforms.includes('windows')).length,
      },
    ],
    [],
  )

  const liveWebIds = useMemo(() => {
    const ids = new Set<string>()
    for (const [id, info] of Object.entries(liveWebMap)) {
      if (info.status === 'live') ids.add(id)
    }
    return ids
  }, [liveWebMap])

  const filteredApps = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return APPS.filter((app) => {
      if (activeFilter === 'available' && !app.available) return false
      if (
        (activeFilter === 'web' || activeFilter === 'android' || activeFilter === 'windows') &&
        !app.platforms.includes(activeFilter)
      ) {
        return false
      }

      if (!normalized) return true

      const statusText = app.available
        ? liveWebIds.has(app.id)
          ? 'available live'
          : 'available'
        : 'coming soon'

      const haystack = [
        app.name,
        app.id,
        app.symbol,
        app.lowercase,
        formatOrder(app.order),
        statusText,
        ...app.platforms.map(getPlatformLabel),
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(normalized)
    })
  }, [activeFilter, liveWebIds, query])

  const showSpotlight = !query.trim() && activeFilter === 'all'

  const resetFilters = () => {
    setQuery('')
    setActiveFilter('all')
  }

  return (
    <PageContainer title="Alpha-Bet — Application Directory">
      <section className="hero">
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          THE ALPHA ECOSYSTEM
        </span>
        <h1>
          Explore the Greek alphabet<span className="accent-dot">.</span>
        </h1>
        <p className="hero-copy">
          Discover, launch, and download applications across the Alpha ecosystem from one unified hub.
        </p>

        <AlphabetSearch
          ref={searchInputRef}
          query={query}
          onQueryChange={setQuery}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          filters={filterOptions}
          inputFocused={inputFocused}
          onFocusChange={setInputFocused}
        />
      </section>

      {showSpotlight && (
        <section className="spotlight-section" aria-labelledby="spotlight-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <Sparkles size={11} aria-hidden="true" />
                READY TO ACCESS
              </span>
              <h2 id="spotlight-heading">Available applications</h2>
            </div>
            <span className="count">
              {formatOrder(AVAILABLE_APPS.length)} active
            </span>
          </div>

          <div className="spotlight-grid">
            {AVAILABLE_APPS.map((app) => {
              const webInfo = liveWebMap[app.id]
              const isWebLive = webInfo?.status === 'live'
              const webHref = getWebLaunchHref(app.id)
              const hasDownloads = app.platforms.some((p) => p === 'android' || p === 'windows')
              const description =
                webInfo?.description ??
                app.description ??
                'Multi-platform application in the Alpha ecosystem.'

              return (
                <article
                  key={app.id}
                  className={`spotlight-card ${isWebLive ? 'is-live' : ''}`}
                >
                  <div className="spotlight-top">
                    <div className="spotlight-identity">
                      <div className="app-emblem is-available is-sm" aria-hidden="true">
                        <span className="app-emblem-glyph">{app.symbol}</span>
                        <span className="app-emblem-index">{formatOrder(app.order)}</span>
                      </div>
                      <div>
                        <div className="spotlight-title-row">
                          <h3>{app.name}</h3>
                          <span className="version-tag">v{webInfo?.version ?? app.version ?? '1.0.0'}</span>
                        </div>
                        <AppStatus available={app.available} webStatus={webInfo?.status ?? null} compact />
                      </div>
                    </div>
                  </div>

                  <p className="spotlight-desc">{description}</p>

                  <div className="spotlight-platforms" aria-label="Supported platforms">
                    {app.platforms.map((platform) => (
                      <span key={platform} className="platform-pill">
                        {getPlatformLabel(platform)}
                      </span>
                    ))}
                  </div>

                  <div className="spotlight-actions">
                    {isWebLive ? (
                      <>
                        <Button kind="anchor" href={webHref} variant="primary" className="btn-sm">
                          <span>Open {app.name}</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </Button>
                        <a
                          href={webHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary btn-sm btn-icon-only"
                          aria-label={`Open ${app.name} in new tab`}
                          title="Open in new tab"
                        >
                          <ExternalLink size={15} />
                        </a>
                      </>
                    ) : (
                      <Button kind="link" to={`/verify/${app.id}`} variant="primary" className="btn-sm">
                        <span>Open overview</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Button>
                    )}

                    {hasDownloads && (
                      <Link
                        to={`/app/${app.id}/install`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Download size={14} aria-hidden="true" />
                        <span>Download</span>
                      </Link>
                    )}

                    <Link
                      to={`/verify/${app.id}`}
                      className="btn btn-ghost btn-sm"
                      aria-label={`More info about ${app.name}`}
                    >
                      <Info size={14} aria-hidden="true" />
                      <span>Verify</span>
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      <section className="directory" aria-labelledby="directory-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">DISCOVER</span>
            <h2 id="directory-heading">Application directory</h2>
          </div>
          <span className="count">
            {formatOrder(filteredApps.length)} / {APPS.length}
          </span>
        </div>

        <AlphabetGrid
          apps={filteredApps}
          liveWebIds={liveWebIds}
          query={query.trim()}
          onSelect={setSelectedApp}
          onReset={resetFilters}
        />
      </section>

      <AppQuickSheet app={selectedApp} onClose={() => setSelectedApp(null)} />
    </PageContainer>
  )
}
