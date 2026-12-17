import { forwardRef } from 'react'
import { Search, X } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import type { DirectoryFilter } from '../../types/app'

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
    },
    ref,
  ) {
    const { t } = useLanguage()

    return (
      <div className="search-controls">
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
