import { useCallback, useEffect, useRef, useState } from 'react'
import { Command, Keyboard, Settings, X } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { useOverlay } from '../../hooks/useOverlay'
import { usePreferences } from '../../hooks/usePreferences'
import { lockBodyScroll } from '../../services/scrollLock'
import { IconButton } from './IconButton'

const EXIT_MS = 200

export function ShortcutsModal() {
  const { shortcutsOpen, closeShortcuts, openCommandPalette, openSettings } = useOverlay()
  if (!shortcutsOpen) return null
  return (
    <ShortcutsDialog
      closeShortcuts={closeShortcuts}
      openCommandPalette={openCommandPalette}
      openSettings={openSettings}
    />
  )
}

function ShortcutsDialog({
  closeShortcuts,
  openCommandPalette,
  openSettings,
}: {
  closeShortcuts: () => void
  openCommandPalette: () => void
  openSettings: () => void
}) {
  const { t } = useLanguage()
  const { reducedMotion } = usePreferences()
  const [closing, setClosing] = useState(false)
  const dialogRef = useRef<HTMLElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const timerRef = useRef<number | null>(null)

  const requestClose = useCallback(() => {
    if (closing) return
    if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      closeShortcuts()
      return
    }
    setClosing(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      closeShortcuts()
    }, EXIT_MS)
  }, [closeShortcuts, closing, reducedMotion])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    const previousFocused = document.activeElement as HTMLElement | null
    const unlockScroll = lockBodyScroll()
    closeBtnRef.current?.focus()

    return () => {
      unlockScroll()
      previousFocused?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [requestClose])

  const groups = [
    {
      title: t.shortcuts.groups.navigation,
      items: [
        { keys: ['Ctrl', 'K'], label: t.shortcuts.items.commandPalette },
        { keys: ['Ctrl', '/'], label: t.shortcuts.items.keymap },
        { keys: ['Ctrl', ','], label: t.shortcuts.items.settings },
        { keys: ['/'], label: t.shortcuts.items.search },
      ],
    },
    {
      title: t.shortcuts.groups.view,
      items: [
        { keys: ['Ctrl', 'G'], label: t.shortcuts.items.gridView },
        { keys: ['Ctrl', 'O'], label: t.shortcuts.items.orbitView },
        { keys: ['↑', '↓', '←', '→'], label: t.shortcuts.items.gridArrows },
        { keys: ['Esc'], label: t.shortcuts.items.closeModal },
      ],
    },
  ]

  return (
    <div
      className={`sheet-backdrop ${closing ? 'is-closing' : 'is-open'}`}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <section
        ref={dialogRef}
        className={`quick-sheet shortcuts-sheet ${closing ? 'is-closing' : 'is-open'}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.shortcuts.dialogLabel}
      >
        <div className="sheet-handle-wrap" aria-hidden="true">
          <span className="sheet-handle" />
        </div>

        <div className="settings-header">
          <div>
            <span className="eyebrow">
              <Keyboard size={12} aria-hidden="true" />
              {t.shortcuts.eyebrow}
            </span>
            <h2 className="settings-title">{t.shortcuts.title}</h2>
          </div>
          <IconButton ref={closeBtnRef} label={t.shortcuts.close} onClick={requestClose}>
            <X size={18} />
          </IconButton>
        </div>

        <div className="settings-body">
          {groups.map((group) => (
            <div key={group.title} className="settings-section">
              <h3 className="settings-section-title">{group.title}</h3>
              <ul className="shortcuts-list">
                {group.items.map((item) => (
                  <li key={item.label} className="shortcut-row">
                    <span>{item.label}</span>
                    <span className="shortcut-keys" aria-hidden="true">
                      {item.keys.map((key, idx) => (
                        <span key={`${key}-${idx}`} className="shortcut-key-wrap">
                          {idx > 0 && key !== '↓' && key !== '←' && key !== '→' && (
                            <span className="shortcut-plus">+</span>
                          )}
                          <kbd className="kbd-cap">{key}</kbd>
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="shortcuts-footer-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={openCommandPalette}
            >
              <Command size={14} aria-hidden="true" />
              <span>{t.command.trigger}</span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={openSettings}>
              <Settings size={14} aria-hidden="true" />
              <span>{t.settings.button}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
