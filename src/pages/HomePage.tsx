import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, History, Sparkles, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlphabetGrid } from '../components/alphabet/AlphabetGrid'
import { AlphabetSearch, type FilterChipOption } from '../components/alphabet/AlphabetSearch'
import { AppActionBar } from '../components/app/AppActionBar'
import { AppQuickSheet } from '../components/app/AppQuickSheet'
import { AppStatus } from '../components/app/AppStatus'
import { PageContainer } from '../components/layout/PageContainer'
import { useLanguage } from '../hooks/useLanguage'
import { useRecentApps } from '../hooks/useRecentApps'
import {
  APPS,
  AVAILABLE_APPS,
  formatOrder,
  getAppDescription,
  getPlatformLabel,
  probeWebApp,
} from '../services/appRegistry'
import { normalizeSearchText } from '../services/searchUtils'
import type { DirectoryFilter, GreekApp, WebBuildInfo } from '../types/app'

const VALID_FILTERS = new Set<DirectoryFilter>(['all', 'available', 'web', 'android', 'windows'])

function parseFilterParam(raw: string | null): DirectoryFilter {
  if (raw && VALID_FILTERS.has(raw as DirectoryFilter)) {
    return raw as DirectoryFilter
  }
  return 'all'
}

export function HomePage() {
  const { t } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const activeFilter = parseFilterParam(searchParams.get('filter'))
  const [inputFocused, setInputFocused] = useState(false)
  const [selectedApp, setSelectedApp] = useState<GreekApp | null>(null)
  const [liveWebMap, setLiveWebMap] = useState<Record<string, WebBuildInfo>>({})
  const { recentIds, recordRecent, clearRecent } = useRecentApps()
  const searchInputRef = useRef<HTMLInputElement>(null)

  const updateSearchParams = (nextQuery: string, nextFilter: DirectoryFilter) => {
    const next = new URLSearchParams()
    if (nextQuery) next.set('q', nextQuery)
    if (nextFilter !== 'all') next.set('filter', nextFilter)
    setSearchParams(next, { replace: true })
  }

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

  // Supports "/" and Ctrl/Cmd+K to focus search; Escape clears or blurs.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        if (!selectedApp) {
          event.preventDefault()
          searchInputRef.current?.focus()
          searchInputRef.current?.select()
        }
        return
      }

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
          const next = new URLSearchParams()
          if (activeFilter !== 'all') next.set('filter', activeFilter)
          setSearchParams(next, { replace: true })
        } else {
          searchInputRef.current?.blur()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeFilter, query, selectedApp, setSearchParams])

  const filterOptions = useMemo<FilterChipOption[]>(
    () => [
      { id: 'all', label: t.home.filters.all, count: APPS.length },
      { id: 'available', label: t.home.filters.available, count: AVAILABLE_APPS.length },
      {
        id: 'web',
        label: t.home.filters.web,
        count: APPS.filter((app) => app.platforms.includes('web')).length,
      },
      {
        id: 'android',
        label: t.home.filters.android,
        count: APPS.filter((app) => app.platforms.includes('android')).length,
      },
      {
        id: 'windows',
        label: t.home.filters.windows,
        count: APPS.filter((app) => app.platforms.includes('windows')).length,
      },
    ],
    [t],
  )

  const liveWebIds = useMemo(() => {
    const ids = new Set<string>()
    for (const [id, info] of Object.entries(liveWebMap)) {
      if (info.status === 'live') ids.add(id)
    }
    return ids
  }, [liveWebMap])

  const recentApps = useMemo(() => {
    return recentIds
      .map((id) => AVAILABLE_APPS.find((app) => app.id === id))
      .filter((app): app is GreekApp => Boolean(app))
  }, [recentIds])

  const filteredApps = useMemo(() => {
    const normalized = normalizeSearchText(query)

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
          ? 'available live web live khả dụng trực tuyến ứng dụng'
          : 'available khả dụng ứng dụng'
        : 'coming soon sắp ra mắt'

      const haystack = normalizeSearchText(
        [
          app.name,
          app.id,
          app.symbol,
          app.lowercase,
          formatOrder(app.order),
          statusText,
          ...app.platforms.map(getPlatformLabel),
        ].join(' '),
      )

      return haystack.includes(normalized)
    })
  }, [activeFilter, liveWebIds, query])

  const showSpotlight = !query.trim() && activeFilter === 'all'
  const webProbeReady = Object.keys(liveWebMap).length > 0
  const liveWebCount = webProbeReady
    ? liveWebIds.size
    : APPS.filter((app) => app.platforms.includes('web')).length

  const resetFilters = () => updateSearchParams('', 'all')

  return (
    <PageContainer title={t.titles.home}>
      <section className="hero-panel">
        <div className="hero-intro">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            {t.home.eyebrow}
          </span>
          <h1>
            {t.home.headline}
            <span className="accent-dot">.</span>
          </h1>
          <p className="hero-copy">{t.home.subtitle}</p>
          <div className="hero-stats" aria-label="Ecosystem summary">
            <span>
              <strong>{formatOrder(AVAILABLE_APPS.length)}</strong> {t.home.activeCount}
            </span>
            <span>
              <strong>{APPS.length}</strong> {t.home.slotsCount}
            </span>
            <span>
              <strong>{webProbeReady ? liveWebCount : '–'}</strong> {t.home.liveWebCount}
            </span>
          </div>
        </div>

        <div className="hero-controls">
          <AlphabetSearch
            ref={searchInputRef}
            query={query}
            onQueryChange={(next) => updateSearchParams(next, activeFilter)}
            activeFilter={activeFilter}
            onFilterChange={(next) => updateSearchParams(query, next)}
            filters={filterOptions}
            inputFocused={inputFocused}
            onFocusChange={setInputFocused}
          />
        </div>
      </section>

      {showSpotlight && recentApps.length > 0 && (
        <section className="recent-bar" aria-label={t.recent.title}>
          <div className="recent-bar-label">
            <History size={14} aria-hidden="true" />
            <span>{t.recent.title}</span>
          </div>
          <div className="recent-chips">
            {recentApps.map((app) => (
              <Link
                key={app.id}
                to={`/verify/${app.id}`}
                className="recent-chip"
                onClick={() => recordRecent(app.id)}
              >
                <span className="recent-glyph" aria-hidden="true">
                  {app.symbol}
                </span>
                <span>{app.name}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            ))}
            <button
              type="button"
              className="recent-clear-btn"
              onClick={clearRecent}
              aria-label={t.recent.clear}
              title={t.recent.clear}
            >
              <X size={13} aria-hidden="true" />
              <span>{t.recent.clear}</span>
            </button>
          </div>
        </section>
      )}

      {showSpotlight && (
        <section className="spotlight-section" aria-labelledby="spotlight-heading">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <Sparkles size={11} aria-hidden="true" />
                {t.home.spotlightEyebrow}
              </span>
              <h2 id="spotlight-heading">{t.home.spotlightHeading}</h2>
            </div>
            <span className="count">{t.home.activeTag(formatOrder(AVAILABLE_APPS.length))}</span>
          </div>

          <div className="spotlight-grid">
            {AVAILABLE_APPS.map((app, index) => {
              const webInfo = liveWebMap[app.id]
              const isWebLive = webInfo?.status === 'live'
              const description = webInfo?.description ?? getAppDescription(app, t)

              return (
                <article
                  key={app.id}
                  style={{ '--item-index': index } as CSSProperties}
                  className={`spotlight-card ${isWebLive ? 'is-live' : ''}`}
                >
                  <div className="spotlight-header-row">
                    <div className="spotlight-identity">
                      <div className="app-emblem is-available is-sm" aria-hidden="true">
                        <span className="app-emblem-glyph">{app.symbol}</span>
                        <span className="app-emblem-index">{formatOrder(app.order)}</span>
                      </div>
                      <div>
                        <div className="spotlight-title-row">
                          <h3>{app.name}</h3>
                          <span className="version-tag">
                            v{webInfo?.version ?? app.version ?? '1.0.0'}
                          </span>
                        </div>
                        <AppStatus
                          available={app.available}
                          platforms={app.platforms}
                          webStatus={webInfo?.status ?? null}
                          compact
                        />
                      </div>
                    </div>

                    <div className="spotlight-platforms" aria-label={t.labels.supportedPlatformsAria}>
                      {app.platforms.map((platform) => (
                        <span key={platform} className="platform-pill">
                          {getPlatformLabel(platform)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="spotlight-desc">{description}</p>

                  <AppActionBar
                    app={app}
                    webStatus={webInfo?.status ?? null}
                    size="sm"
                    onRecordRecent={recordRecent}
                  />
                </article>
              )
            })}
          </div>
        </section>
      )}

      <section className="directory" aria-labelledby="directory-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{t.home.directoryEyebrow}</span>
            <h2 id="directory-heading">{t.home.directoryHeading}</h2>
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

      <AppQuickSheet
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
        onRecordRecent={recordRecent}
      />
    </PageContainer>
  )
}
