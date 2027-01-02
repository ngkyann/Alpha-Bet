import { forwardRef } from 'react'
import { ArrowUpRight, History, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../hooks/useLanguage'
import type { DirectoryFilter, GreekApp } from '../../types/app'

export interface FilterChipOption {
  id: DirectoryFilter
  label: string
  count: number
}

interface AlphabetSearchProps {
  query: string
  onQueryChange: (value: string) => void
  activeFilter: DirectoryFilter
  onFilterChange: (filter: DirectoryFilter) => void
  filters: readonly FilterChipOption[]
  inputFocused: boolean
  onFocusChange: (focused: boolean) => void
  recentApps?: readonly GreekApp[]
  onRecordRecent?: (appId: string) => void
  onClearRecent?: () => void
}

export const AlphabetSearch = forwardRef<HTMLInputElement, AlphabetSearchProps>(
  function AlphabetSearch(
    {
      query,
      onQueryChange,
      activeFilter,
      onFilterChange,
      filters,
      inputFocused,
      onFocusChange,
      recentApps = [],
      onRecordRecent,
      onClearRecent,
    },
    ref,
  ) {
    const { t } = useLanguage()
    const showRecent = inputFocused && !query.trim() && recentApps.length > 0

    return (
      <div className="search-controls">
        <div className="search-box-wrap">
          <div className={`search-box ${inputFocused ? 'is-focused' : ''}`}>
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              ref={ref}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              onFocus={() => onFocusChange(true)}
              onBlur={() => onFocusChange(false)}
              placeholder={t.home.searchPlaceholder}
              aria-label={t.home.searchLabel}
              aria-expanded={showRecent}
              autoComplete="off"
              spellCheck={false}
            />
            {query ? (
              <button
                type="button"
                className="search-clear"
                onClick={() => onQueryChange('')}
                aria-label={t.home.clearSearch}
              >
                <X size={15} />
              </button>
            ) : (
              <kbd className="search-shortcut" aria-hidden="true">
                /
              </kbd>
            )}
          </div>

          {showRecent && (
            <div
              className="search-recent-dropdown"
              role="region"
              aria-label={t.recent.title}
              onMouseDown={(event) => event.preventDefault()}
            >
              <div className="search-recent-head">
                <span className="search-recent-label">
                  <History size={13} aria-hidden="true" />
                  <span>{t.recent.title}</span>
                </span>
                {onClearRecent && (
                  <button
                    type="button"
                    className="recent-clear-btn"
                    onClick={onClearRecent}
                    aria-label={t.recent.clear}
                    title={t.recent.clear}
                  >
                    <X size={12} aria-hidden="true" />
                    <span>{t.recent.clear}</span>
                  </button>
                )}
              </div>
              <div className="search-recent-list">
                {recentApps.map((app) => (
                  <Link
                    key={app.id}
                    to={`/verify/${app.id}`}
                    className="search-recent-item"
                    onClick={() => {
                      onRecordRecent?.(app.id)
                      onFocusChange(false)
                    }}
                  >
                    <span className="recent-glyph" aria-hidden="true">
                      {app.symbol}
                    </span>
                    <span className="search-recent-name">{app.name}</span>
                    <ArrowUpRight size={13} className="search-recent-arrow" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="filter-strip" role="tablist" aria-label={t.home.filterLabel}>
          {filters.map((filter) => {
            const selected = activeFilter === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`filter-chip ${selected ? 'is-active' : ''}`}
                onClick={() => onFilterChange(filter.id)}
              >
                <span>{filter.label}</span>
                <span className="filter-count">{filter.count}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  },
)
