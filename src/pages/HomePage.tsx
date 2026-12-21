import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, History, LayoutGrid, Orbit, Sparkles, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlphabetGrid } from '../components/alphabet/AlphabetGrid'
import { AlphabetOrbit } from '../components/alphabet/AlphabetOrbit'
import { AlphabetSearch, type FilterChipOption } from '../components/alphabet/AlphabetSearch'
import { AppQuickSheet } from '../components/app/AppQuickSheet'
import { SpotlightCard } from '../components/app/SpotlightCard'
import { PageContainer } from '../components/layout/PageContainer'
import { AccentPicker } from '../components/ui/AccentPicker'
import { useLanguage } from '../hooks/useLanguage'
import { usePreferences } from '../hooks/usePreferences'
import { useRecentApps } from '../hooks/useRecentApps'
import {
  APPS,
  AVAILABLE_APPS,
  formatOrder,
  getPlatformLabel,
  probeWebApp,
} from '../services/appRegistry'
import { triggerHaptic } from '../services/haptics'
import { normalizeSearchText } from '../services/searchUtils'
import type { DirectoryFilter, GreekApp, WebBuildInfo } from '../types/app'

type DirectoryView = 'grid' | 'orbit'

const VALID_FILTERS = new Set<DirectoryFilter>(['all', 'available', 'web', 'android', 'windows'])
const VIEW_STORAGE_KEY = 'alpha-bet-dir-view'

function parseFilterParam(raw: string | null): DirectoryFilter {
  if (raw && VALID_FILTERS.has(raw as DirectoryFilter)) {
    return raw as DirectoryFilter
  }
  return 'all'
}

function readStoredView(): DirectoryView {
  try {
    return localStorage.getItem(VIEW_STORAGE_KEY) === 'orbit' ? 'orbit' : 'grid'
  } catch {
    return 'grid'
  }
}

export function HomePage() {
  const { t } = useLanguage()
  const { commandOpen } = usePreferences()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const activeFilter = parseFilterParam(searchParams.get('filter'))
  const [viewMode, setViewMode] = useState<DirectoryView>(readStoredView)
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

  const handleViewChange = (next: DirectoryView) => {
    if (next === viewMode) return
    triggerHaptic(8)
    setViewMode(next)
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, next)
    } catch {
      // Ignore storage persistence errors.
    }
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

  // "/" focuses inline search; Ctrl+K / Cmd+K is handled globally by PreferencesProvider.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target as HTMLElement | null
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable)

      if (event.key === '/' && !isEditable && !selectedApp && !commandOpen) {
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
  }, [activeFilter, commandOpen, query, selectedApp, setSearchParams])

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

  const handleSelectApp = (app: GreekApp) => {
    triggerHaptic(6)
    setSelectedApp(app)
  }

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
          <AccentPicker />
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
            {AVAILABLE_APPS.map((app, index) => (
              <SpotlightCard
                key={app.id}
                app={app}
                index={index}
                webInfo={liveWebMap[app.id]}
                onRecordRecent={recordRecent}
              />
            ))}
          </div>
        </section>
      )}

      <section className="directory" aria-labelledby="directory-heading">
        <div className="section-heading section-heading-row">
          <div>
            <span className="eyebrow">{t.home.directoryEyebrow}</span>
            <h2 id="directory-heading">{t.home.directoryHeading}</h2>
          </div>

          <div className="directory-controls-right">
            <div
              className="view-toggle"
              data-view={viewMode}
              role="group"
              aria-label={t.directoryView.label}
            >
              <span className="view-slider" aria-hidden="true" />
              <button
                type="button"
                className={`view-option ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => handleViewChange('grid')}
                aria-pressed={viewMode === 'grid'}
              >
                <LayoutGrid size={13} aria-hidden="true" />
                <span>{t.directoryView.grid}</span>
              </button>
              <button
                type="button"
                className={`view-option ${viewMode === 'orbit' ? 'is-active' : ''}`}
                onClick={() => handleViewChange('orbit')}
                aria-pressed={viewMode === 'orbit'}
              >
                <Orbit size={13} aria-hidden="true" />
                <span>{t.directoryView.orbit}</span>
              </button>
            </div>
            <span className="count">
              {formatOrder(filteredApps.length)} / {APPS.length}
            </span>
          </div>
        </div>

        <div key={viewMode} className="view-switch-panel">
          {viewMode === 'grid' ? (
            <AlphabetGrid
              apps={filteredApps}
              liveWebIds={liveWebIds}
              query={query.trim()}
              onSelect={handleSelectApp}
              onReset={resetFilters}
            />
          ) : (
            <AlphabetOrbit
              apps={filteredApps}
              liveWebIds={liveWebIds}
              query={query.trim()}
              onReset={resetFilters}
              onRecordRecent={recordRecent}
            />
          )}
        </div>
      </section>

      <AppQuickSheet
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
        onRecordRecent={recordRecent}
      />
    </PageContainer>
  )
}
