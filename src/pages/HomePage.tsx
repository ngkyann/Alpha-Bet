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
import { useFavorites } from '../hooks/useFavorites'
import { useLanguage } from '../hooks/useLanguage'
import { useLiveWebMap } from '../hooks/useLiveWebMap'
import { useOverlay } from '../hooks/useOverlay'
import { usePreferences } from '../hooks/usePreferences'
import { useRecentApps } from '../hooks/useRecentApps'
import { useRouteActive } from '../i18n/routeActiveContext'
import {
  APPS,
  AVAILABLE_APPS,
  formatOrder,
  getPlatformLabel,
} from '../services/appRegistry'
import { triggerHaptic } from '../services/haptics'
import { normalizeSearchText } from '../services/searchUtils'
import type { DirectoryFilter, GreekApp } from '../types/app'

type DirectoryView = 'grid' | 'orbit'

const VALID_FILTERS = new Set<DirectoryFilter>(['all', 'available', 'web', 'android', 'windows'])

function parseFilterParam(raw: string | null): DirectoryFilter {
  if (raw && VALID_FILTERS.has(raw as DirectoryFilter)) {
    return raw as DirectoryFilter
  }
  return 'all'
}

export function HomePage() {
  const { t } = useLanguage()
  const { defaultView: viewMode, setDefaultView } = usePreferences()
  const { commandOpen, settingsOpen, shortcutsOpen } = useOverlay()
  const isRouteActive = useRouteActive()
  const [searchParams, setSearchParams] = useSearchParams()
  const urlQuery = searchParams.get('q') ?? ''
  const activeFilter = parseFilterParam(searchParams.get('filter'))
  const [queryDraft, setQueryDraft] = useState<string | null>(null)
  const [inputFocused, setInputFocused] = useState(false)
  const [selectedApp, setSelectedApp] = useState<GreekApp | null>(null)
  const liveWebMap = useLiveWebMap(AVAILABLE_APPS)
  const { recentIds, recordRecent, clearRecent } = useRecentApps()
  const { favoriteIds } = useFavorites()
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])
  const searchInputRef = useRef<HTMLInputElement>(null)
  const debounceTimerRef = useRef<number | null>(null)
  const activeFilterRef = useRef<DirectoryFilter>(activeFilter)
  const query = queryDraft ?? urlQuery

  useEffect(() => {
    activeFilterRef.current = activeFilter
  }, [activeFilter])

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  const updateSearchParams = (nextQuery: string, nextFilter: DirectoryFilter) => {
    const next = new URLSearchParams()
    if (nextQuery) next.set('q', nextQuery)
    if (nextFilter !== 'all') next.set('filter', nextFilter)
    setSearchParams(next, { replace: true })
  }

  const handleQueryChange = (nextQuery: string) => {
    setQueryDraft(nextQuery)
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
    }
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null
      updateSearchParams(nextQuery, activeFilterRef.current)
      setQueryDraft(null)
    }, 120)
  }

  const handleFilterChange = (nextFilter: DirectoryFilter) => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    activeFilterRef.current = nextFilter
    updateSearchParams(query, nextFilter)
    setQueryDraft(null)
  }

  const handleViewChange = (next: DirectoryView) => {
    if (next === viewMode) return
    setDefaultView(next)
  }

  // "/" focuses inline search; Ctrl+K / Cmd+K is handled globally by PreferencesProvider.
  useEffect(() => {
    if (!isRouteActive) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target as HTMLElement | null
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.isContentEditable)

      if (
        event.key === '/' &&
        !isEditable &&
        !selectedApp &&
        !commandOpen &&
        !settingsOpen &&
        !shortcutsOpen
      ) {
        event.preventDefault()
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
        return
      }

      if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        if (query) {
          if (debounceTimerRef.current !== null) {
            window.clearTimeout(debounceTimerRef.current)
            debounceTimerRef.current = null
          }
          setQueryDraft(null)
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
  }, [activeFilter, commandOpen, isRouteActive, query, selectedApp, setSearchParams, settingsOpen, shortcutsOpen])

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

  const resetFilters = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    setQueryDraft(null)
    updateSearchParams('', 'all')
  }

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
          <div className="hero-meta-row">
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
        </div>

        <div className="hero-controls">
          <AlphabetSearch
            ref={searchInputRef}
            query={query}
            onQueryChange={handleQueryChange}
            activeFilter={activeFilter}
            onFilterChange={handleFilterChange}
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

        <div className="view-switch-stage">
          <div
            className={`view-switch-pane ${viewMode === 'grid' ? 'is-active' : 'is-inactive'}`}
            aria-hidden={viewMode !== 'grid'}
            inert={viewMode !== 'grid'}
          >
            <AlphabetGrid
              apps={filteredApps}
              liveWebIds={liveWebIds}
              favoriteIds={favoriteSet}
              query={query.trim()}
              onSelect={handleSelectApp}
              onReset={resetFilters}
            />
          </div>
          <div
            className={`view-switch-pane ${viewMode === 'orbit' ? 'is-active' : 'is-inactive'}`}
            aria-hidden={viewMode !== 'orbit'}
            inert={viewMode !== 'orbit'}
          >
            <AlphabetOrbit
              apps={filteredApps}
              liveWebIds={liveWebIds}
              favoriteIds={favoriteSet}
              query={query.trim()}
              onReset={resetFilters}
              onRecordRecent={recordRecent}
            />
          </div>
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
