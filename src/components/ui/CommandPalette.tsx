import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Compass,
  Download,
  Globe,
  Info,
  Keyboard,
  LayoutGrid,
  Monitor,
  Moon,
  Orbit,
  Palette,
  Search,
  Settings,
  Smartphone,
  Star,
  Sun,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useFavorites } from '../../hooks/useFavorites'
import { useLanguage } from '../../hooks/useLanguage'
import { useModalDialog } from '../../hooks/useModalDialog'
import { useOverlay } from '../../hooks/useOverlay'
import { usePreferences } from '../../hooks/usePreferences'
import { useToast } from '../../hooks/useToast'
import { ACCENT_PRESETS } from '../../i18n/preferencesContext'
import { APPS, AVAILABLE_APPS, getWebLaunchHref } from '../../services/appRegistry'
import { triggerHaptic } from '../../services/haptics'
import { recordRecentAppId } from '../../services/recentApps'
import { normalizeSearchText } from '../../services/searchUtils'
import { formatShortcut, getPrimaryModLabel } from '../../services/shortcutUtils'

interface CommandEntry {
  id: string
  group: 'apps' | 'navigation' | 'appearance'
  label: string
  meta?: string
  keywords: string
  active?: boolean
  swatch?: string
  Icon: typeof Compass
  run: () => void
}

const EXIT_MS = 190

export function CommandPalette() {
  const { commandOpen, closeCommandPalette, openSettings, openShortcuts } = useOverlay()
  if (!commandOpen) return null
  return (
    <CommandPaletteDialog
      closeCommandPalette={closeCommandPalette}
      openSettings={openSettings}
      openShortcuts={openShortcuts}
    />
  )
}

function CommandPaletteDialog({
  closeCommandPalette,
  openSettings,
  openShortcuts,
}: {
  closeCommandPalette: () => void
  openSettings: () => void
  openShortcuts: () => void
}) {
  const { lang, setLang, t } = useLanguage()
  const {
    theme,
    setTheme,
    accent,
    auroraUnlocked,
    setAccent,
    hapticEnabled,
    toggleHaptic,
    defaultView,
    setDefaultView,
    favToggleShortcut,
    reducedMotion,
    canInstallPwa,
    promptInstallPwa,
  } = usePreferences()
  const { isFavorite, toggleFavorite } = useFavorites()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const supportsVibrate =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
  const { closing, dialogRef, requestClose } = useModalDialog({
    onClose: closeCommandPalette,
    reducedMotion,
    exitMs: EXIT_MS,
    initialFocusRef: inputRef,
    focusableSelector: 'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])',
  })

  const commands = useMemo<CommandEntry[]>(() => {
    const items: CommandEntry[] = []

    for (const app of AVAILABLE_APPS) {
      if (app.platforms.includes('web')) {
        items.push({
          id: `open-${app.id}`,
          group: 'apps',
          label: t.command.openWeb(app.name),
          meta: `/app/${app.id}/`,
          keywords: `${app.name} ${app.id} ${app.symbol} open mo web launch`,
          Icon: ArrowUpRight,
          run: () => {
            recordRecentAppId(app.id)
            window.location.assign(getWebLaunchHref(app.id))
          },
        })
      }

      if (app.platforms.some((p) => p === 'android' || p === 'windows')) {
        items.push({
          id: `download-${app.id}`,
          group: 'apps',
          label: t.command.downloadApp(app.name),
          meta: app.platforms.filter((p) => p !== 'web').join(' · '),
          keywords: `${app.name} ${app.id} ${app.symbol} download tai apk msi android windows`,
          Icon: Download,
          run: () => {
            recordRecentAppId(app.id)
            navigate(`/app/${app.id}/install`)
          },
        })
      }

      items.push({
        id: `info-${app.id}`,
        group: 'apps',
        label: t.command.appInfo(app.name),
        meta: `/verify/${app.id}`,
        keywords: `${app.name} ${app.id} ${app.symbol} info thong tin verify`,
        Icon: Info,
        run: () => {
          recordRecentAppId(app.id)
          navigate(`/verify/${app.id}`)
        },
      })

      const starred = isFavorite(app.id)
      items.push({
        id: `fav-${app.id}`,
        group: 'apps',
        label: starred ? t.favorites.removeAria(app.name) : t.favorites.addAria(app.name),
        keywords: `${app.name} ${app.id} favorite star bookmark yeu thich danh dau`,
        active: starred,
        Icon: Star,
        run: () => {
          const added = toggleFavorite(app.id)
          showToast(
            added ? t.favorites.addedToast(app.name) : t.favorites.removedToast(app.name),
            'info',
          )
        },
      })
    }

    for (const app of APPS.filter((item) => !item.available)) {
      items.push({
        id: `slot-${app.id}`,
        group: 'apps',
        label: t.command.appInfo(app.name),
        meta: `${app.symbol} · ${t.status.comingSoon}`,
        keywords: `${app.name} ${app.id} ${app.symbol} ${app.lowercase} coming soon sap ra mat`,
        Icon: Info,
        run: () => navigate(`/verify/${app.id}`),
      })
    }

    items.push(
      {
        id: 'nav-directory',
        group: 'navigation',
        label: t.nav.directory,
        meta: '/',
        keywords: 'directory home danh muc trang chu apps',
        Icon: Compass,
        run: () => navigate('/'),
      },
      {
        id: 'nav-favorites',
        group: 'navigation',
        label: t.nav.favorites,
        meta: formatShortcut(favToggleShortcut),
        keywords: 'favorites starred bookmarks yeu thich danh dau',
        Icon: Star,
        run: () => navigate('/favorites'),
      },
      {
        id: 'nav-about',
        group: 'navigation',
        label: t.nav.about,
        meta: '/about',
        keywords: 'about gioi thieu project du an',
        Icon: Info,
        run: () => navigate('/about'),
      },
      {
        id: 'open-settings',
        group: 'navigation',
        label: t.settings.button,
        meta: `${getPrimaryModLabel()}+,`,
        keywords: 'settings preferences cai dat tuy chinh theme language',
        Icon: Settings,
        run: () => openSettings(),
      },
      {
        id: 'open-shortcuts',
        group: 'navigation',
        label: t.shortcuts.items.keymap,
        meta: `${getPrimaryModLabel()}+/`,
        keywords: 'shortcuts keymap phim tat help keyboard',
        Icon: Keyboard,
        run: () => openShortcuts(),
      },
      {
        id: 'view-grid',
        group: 'navigation',
        label: t.shortcuts.items.gridView,
        meta: `${getPrimaryModLabel()}+G`,
        keywords: 'grid view luoi directory',
        active: defaultView === 'grid',
        Icon: LayoutGrid,
        run: () => {
          setDefaultView('grid')
          navigate('/')
          showToast(t.directoryView.switchedGrid, 'info')
        },
      },
      {
        id: 'view-orbit',
        group: 'navigation',
        label: t.shortcuts.items.orbitView,
        meta: `${getPrimaryModLabel()}+O`,
        keywords: 'orbit view quy dao xoay directory',
        active: defaultView === 'orbit',
        Icon: Orbit,
        run: () => {
          setDefaultView('orbit')
          navigate('/')
          showToast(t.directoryView.switchedOrbit, 'info')
        },
      },
      {
        id: 'theme-system',
        group: 'appearance',
        label: t.command.themeSystem,
        keywords: 'theme system he thong giao dien',
        active: theme === 'system',
        Icon: Monitor,
        run: () => setTheme('system'),
      },
      {
        id: 'theme-light',
        group: 'appearance',
        label: t.command.themeLight,
        keywords: 'theme light sang white giao dien',
        active: theme === 'light',
        Icon: Sun,
        run: () => setTheme('light'),
      },
      {
        id: 'theme-dark',
        group: 'appearance',
        label: t.command.themeDark,
        keywords: 'theme dark toi night giao dien',
        active: theme === 'dark',
        Icon: Moon,
        run: () => setTheme('dark'),
      },
      {
        id: 'lang-vi',
        group: 'appearance',
        label: t.command.langVi,
        keywords: 'language ngon ngu tieng viet vi vietnamese',
        active: lang === 'vi',
        Icon: Globe,
        run: () => {
          triggerHaptic(8)
          setLang('vi')
        },
      },
      {
        id: 'lang-en',
        group: 'appearance',
        label: t.command.langEn,
        keywords: 'language ngon ngu english en tieng anh',
        active: lang === 'en',
        Icon: Globe,
        run: () => {
          triggerHaptic(8)
          setLang('en')
        },
      },
    )

    for (const preset of ACCENT_PRESETS) {
      const name = t.accent[preset.id]
      items.push({
        id: `accent-${preset.id}`,
        group: 'appearance',
        label: t.command.accentPrefix(name),
        keywords: `accent color planet hanh tinh ${preset.id} ${name}`,
        active: accent === preset.id,
        swatch: preset.gradient,
        Icon: Palette,
        run: () => setAccent(preset.id),
      })
    }

    if (auroraUnlocked || accent === 'aurora') {
      items.push({
        id: 'accent-aurora',
        group: 'appearance',
        label: t.command.accentPrefix(t.accent.aurora),
        keywords: 'aurora rainbow cau vong cuc quang easter egg accent color',
        active: accent === 'aurora',
        swatch: 'linear-gradient(135deg, #f09436, #29b6df, #9c72f0)',
        Icon: Palette,
        run: () => {
          setAccent('aurora')
          showToast(t.accent.auroraUnlocked, 'info')
        },
      })
    }

    if (canInstallPwa) {
      items.push({
        id: 'install-pwa',
        group: 'navigation',
        label: t.pwa.commandLabel,
        keywords: 'install pwa app cai dat android desktop',
        Icon: Download,
        run: () => {
          void promptInstallPwa()
        },
      })
    }

    if (supportsVibrate) {
      items.push({
        id: 'toggle-haptic',
        group: 'appearance',
        label: hapticEnabled ? t.command.hapticOn : t.command.hapticOff,
        keywords: 'haptic vibrate rung android phan hoi',
        active: hapticEnabled,
        Icon: Smartphone,
        run: () => {
          const nextLabel = !hapticEnabled ? t.command.hapticOn : t.command.hapticOff
          toggleHaptic()
          showToast(nextLabel, 'info')
        },
      })
    }

    return items
  }, [accent, auroraUnlocked, canInstallPwa, defaultView, favToggleShortcut, hapticEnabled, isFavorite, lang, navigate, openSettings, openShortcuts, promptInstallPwa, setAccent, setDefaultView, setLang, setTheme, showToast, supportsVibrate, t, theme, toggleFavorite, toggleHaptic])

  const filtered = useMemo(() => {
    const normalized = normalizeSearchText(query)
    if (!normalized) {
      // Keep the default view crisp: show active apps, nav, and appearance controls first.
      return commands.filter((cmd) => !cmd.id.startsWith('slot-'))
    }
    return commands.filter((cmd) =>
      normalizeSearchText(`${cmd.label} ${cmd.meta ?? ''} ${cmd.keywords}`).includes(normalized),
    )
  }, [commands, query])

  const safeIndex = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1)

  const executeEntry = useCallback(
    (entry: CommandEntry) => {
      triggerHaptic(8)
      closeCommandPalette()
      entry.run()
    },
    [closeCommandPalette],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActiveIndex((idx) => (filtered.length === 0 ? 0 : (idx + 1) % filtered.length))
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActiveIndex((idx) =>
          filtered.length === 0 ? 0 : (idx - 1 + filtered.length) % filtered.length,
        )
      } else if (event.key === 'Enter' && filtered[safeIndex]) {
        const active = document.activeElement
        if (active instanceof HTMLButtonElement && !active.classList.contains('cmd-item')) {
          return
        }
        event.preventDefault()
        executeEntry(filtered[safeIndex])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [executeEntry, filtered, safeIndex])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const selected = list.querySelector<HTMLElement>('.cmd-item.is-selected')
    selected?.scrollIntoView({ block: 'nearest' })
  }, [safeIndex, filtered.length])

  const groups: Array<{ id: CommandEntry['group']; title: string }> = [
    { id: 'apps', title: t.command.groups.apps },
    { id: 'navigation', title: t.command.groups.navigation },
    { id: 'appearance', title: t.command.groups.appearance },
  ]

  let flatCounter = -1

  return (
    <div
      className={`sheet-backdrop cmd-backdrop ${closing ? 'is-closing' : 'is-open'}`}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <section
        ref={dialogRef}
        className={`cmd-dialog ${closing ? 'is-closing' : 'is-open'}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.command.dialogLabel}
      >
        <div className="cmd-search-row">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            placeholder={t.command.placeholder}
            aria-label={t.command.dialogLabel}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="search-clear"
            onClick={requestClose}
            aria-label={t.command.close}
          >
            <X size={16} />
          </button>
        </div>

        <div ref={listRef} className="cmd-list" role="listbox">
          {filtered.length === 0 ? (
            <p className="cmd-empty">{t.command.empty}</p>
          ) : (
            groups.map((group) => {
              const groupItems = filtered.filter((item) => item.group === group.id)
              if (groupItems.length === 0) return null
              return (
                <div key={group.id} className="cmd-group">
                  <div className="cmd-group-title">{group.title}</div>
                  {groupItems.map((entry) => {
                    flatCounter += 1
                    const currentIdx = flatCounter
                    const isSelected = currentIdx === safeIndex
                    const { Icon } = entry
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`cmd-item ${isSelected ? 'is-selected' : ''}`}
                        onMouseEnter={() => setActiveIndex(currentIdx)}
                        onClick={() => executeEntry(entry)}
                      >
                        <span className="cmd-item-icon" aria-hidden="true">
                          {entry.swatch ? (
                            <span
                              className="cmd-swatch"
                              style={{ background: entry.swatch }}
                            />
                          ) : (
                            <Icon size={15} />
                          )}
                        </span>
                        <span className="cmd-item-label">{entry.label}</span>
                        {entry.meta && <span className="cmd-item-meta">{entry.meta}</span>}
                        {entry.active && <Check size={14} className="cmd-item-check" aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>{t.command.hints}</span>
        </div>
      </section>
    </div>
  )
}
