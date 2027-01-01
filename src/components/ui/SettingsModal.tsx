import { useEffect, useState } from 'react'
import {
  Command,
  Download,
  Keyboard,
  LayoutGrid,
  Monitor,
  Moon,
  Orbit,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react'
import { SITE_META } from '../../data/navigation'
import { useLanguage } from '../../hooks/useLanguage'
import { useModalDialog } from '../../hooks/useModalDialog'
import { useOverlay } from '../../hooks/useOverlay'
import { usePreferences } from '../../hooks/usePreferences'
import { useToast } from '../../hooks/useToast'
import { ACCENT_PRESETS } from '../../i18n/preferencesContext'
import { AVAILABLE_APPS, clearProbeCaches } from '../../services/appRegistry'
import {
  clearReleaseCache,
  fetchLatestGitHubRelease,
  notifyReleaseUpdates,
} from '../../services/githubReleases'
import { triggerHaptic } from '../../services/haptics'
import { clearRecentAppIds } from '../../services/recentApps'
import {
  DEFAULT_FAV_TOGGLE_SHORTCUT,
  captureShortcutFromEvent,
  formatShortcut,
  formatShortcutParts,
  getPrimaryModLabel,
  serializeShortcut,
} from '../../services/shortcutUtils'
import type { ThemeMode } from '../../types/app'
import { IconButton } from './IconButton'

const EXIT_MS = 220

export function SettingsModal() {
  const {
    settingsOpen,
    closeSettings,
    openCommandPalette,
    openShortcuts,
    recordingShortcut,
    setRecordingShortcut,
  } = useOverlay()
  if (!settingsOpen) return null
  return (
    <SettingsDialog
      closeSettings={closeSettings}
      openCommandPalette={openCommandPalette}
      openShortcuts={openShortcuts}
      recordingShortcut={recordingShortcut}
      setRecordingShortcut={setRecordingShortcut}
    />
  )
}

function SettingsDialog({
  closeSettings,
  openCommandPalette,
  openShortcuts,
  recordingShortcut,
  setRecordingShortcut,
}: {
  closeSettings: () => void
  openCommandPalette: () => void
  openShortcuts: () => void
  recordingShortcut: boolean
  setRecordingShortcut: (recording: boolean) => void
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
    starfieldEnabled,
    toggleStarfield,
    tiltEnabled,
    toggleTilt,
    reducedMotion,
    toggleReducedMotion,
    defaultView,
    setDefaultView,
    favToggleShortcut,
    setFavToggleShortcut,
    resetFavToggleShortcut,
    canInstallPwa,
    promptInstallPwa,
    resetPreferences,
  } = usePreferences()
  const { showToast } = useToast()

  const [checkingUpdates, setCheckingUpdates] = useState(false)
  const { closing, dialogRef, closeBtnRef, requestClose } = useModalDialog({
    onClose: () => {
      setRecordingShortcut(false)
      closeSettings()
    },
    reducedMotion,
    exitMs: EXIT_MS,
  })
  const supportsVibrate =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'

  useEffect(() => {
    return () => {
      setRecordingShortcut(false)
    }
  }, [setRecordingShortcut])

  useEffect(() => {
    if (!recordingShortcut) return

    const onCapture = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
      const result = captureShortcutFromEvent(event)
      if (result.status === 'ignore') return
      if (result.status === 'cancel') {
        setRecordingShortcut(false)
        return
      }
      if (result.status === 'invalid') {
        showToast(t.settings.shortcutInvalid, 'error')
        return
      }
      if (result.status === 'reserved') {
        showToast(t.settings.shortcutReserved(formatShortcut(result.binding)), 'error')
        return
      }
      setFavToggleShortcut(result.binding)
      setRecordingShortcut(false)
      showToast(t.settings.shortcutSaved(formatShortcut(result.binding)), 'success')
    }

    window.addEventListener('keydown', onCapture, true)
    return () => window.removeEventListener('keydown', onCapture, true)
  }, [recordingShortcut, setFavToggleShortcut, setRecordingShortcut, showToast, t])

  const isDefaultFavShortcut =
    serializeShortcut(favToggleShortcut) === serializeShortcut(DEFAULT_FAV_TOGGLE_SHORTCUT)
  const favShortcutParts = formatShortcutParts(favToggleShortcut)
  const modKey = getPrimaryModLabel()

  const handleCheckUpdates = async () => {
    if (checkingUpdates) return
    triggerHaptic(8)
    setCheckingUpdates(true)
    try {
      const results = await Promise.all(
        AVAILABLE_APPS.map(async (app) => {
          const release = await fetchLatestGitHubRelease(app.repository, { forceRefresh: true })
          return release ? `${app.name} v${release.version}` : null
        }),
      )
      notifyReleaseUpdates()
      const found = results.filter((item): item is string => Boolean(item))
      if (found.length > 0) {
        showToast(t.settings.updatesSummary(found.join(' · ')), 'success')
      } else {
        showToast(t.settings.updatesFailed, 'error')
      }
    } finally {
      setCheckingUpdates(false)
    }
  }

  const handleClearCache = () => {
    triggerHaptic(8)
    clearProbeCaches()
    clearReleaseCache()
    clearRecentAppIds()
    showToast(t.settings.cacheCleared, 'info')
  }

  const handleReset = () => {
    resetPreferences()
    showToast(t.settings.defaultsRestored, 'info')
  }

  const themeOptions: Array<{ id: ThemeMode; label: string; Icon: typeof Monitor }> = [
    { id: 'system', label: t.theme.system, Icon: Monitor },
    { id: 'light', label: t.theme.light, Icon: Sun },
    { id: 'dark', label: t.theme.dark, Icon: Moon },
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
        className={`quick-sheet settings-sheet ${closing ? 'is-closing' : 'is-open'}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.settings.dialogLabel}
      >
        <div className="sheet-handle-wrap" aria-hidden="true">
          <span className="sheet-handle" />
        </div>

        <div className="settings-header">
          <div>
            <div className="settings-eyebrow-row">
              <span className="eyebrow">{t.settings.eyebrow}</span>
              <span className="version-tag">v{SITE_META.version}</span>
            </div>
            <h2 className="settings-title">{t.settings.title}</h2>
          </div>
          <IconButton
            ref={closeBtnRef}
            label={t.settings.close}
            onClick={requestClose}
          >
            <X size={18} />
          </IconButton>
        </div>

        <div className="settings-body">
          {/* Language & Theme */}
          <div className="settings-section">
            <h3 className="settings-section-title">{t.settings.sections.general}</h3>

            <div className="settings-row">
              <span className="settings-label">{t.settings.languageLabel}</span>
              <div className="lang-toggle" data-lang={lang} role="group" aria-label={t.settings.languageLabel}>
                <span className="lang-slider" aria-hidden="true" />
                <button
                  type="button"
                  className={`lang-option ${lang === 'vi' ? 'is-active' : ''}`}
                  onClick={() => {
                    triggerHaptic(8)
                    setLang('vi')
                  }}
                  aria-pressed={lang === 'vi'}
                >
                  VI
                </button>
                <button
                  type="button"
                  className={`lang-option ${lang === 'en' ? 'is-active' : ''}`}
                  onClick={() => {
                    triggerHaptic(8)
                    setLang('en')
                  }}
                  aria-pressed={lang === 'en'}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="settings-row settings-row-stack">
              <span className="settings-label">{t.settings.themeLabel}</span>
              <div className="seg-3" data-value={theme} role="group" aria-label={t.settings.themeLabel}>
                <span className="seg-3-slider" aria-hidden="true" />
                {themeOptions.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`seg-3-option ${theme === id ? 'is-active' : ''}`}
                    onClick={() => setTheme(id)}
                    aria-pressed={theme === id}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Colors & Layout */}
          <div className="settings-section">
            <h3 className="settings-section-title">{t.settings.sections.appearance}</h3>

            <div className="settings-row">
              <span className="settings-label">{t.settings.accentLabel}</span>
              <div className="accent-swatches" role="group" aria-label={t.settings.accentLabel}>
                {ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`accent-dot-btn ${accent === preset.id ? 'is-active' : ''}`}
                    style={{ backgroundColor: preset.swatch }}
                    onClick={() => setAccent(preset.id)}
                    aria-label={`${t.accent.label}: ${t.accent[preset.id]}`}
                    aria-pressed={accent === preset.id}
                    title={t.accent[preset.id]}
                  />
                ))}
                {(auroraUnlocked || accent === 'aurora') && (
                  <button
                    type="button"
                    className={`accent-dot-btn aurora-swatch ${accent === 'aurora' ? 'is-active' : ''}`}
                    onClick={() => setAccent(accent === 'aurora' ? 'indigo' : 'aurora')}
                    aria-label={`${t.accent.label}: ${t.accent.aurora}`}
                    aria-pressed={accent === 'aurora'}
                    title={t.accent.aurora}
                  >
                    <Sparkles size={11} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="settings-row">
              <span className="settings-label">{t.settings.defaultViewLabel}</span>
              <div className="view-toggle" data-view={defaultView} role="group" aria-label={t.settings.defaultViewLabel}>
                <span className="view-slider" aria-hidden="true" />
                <button
                  type="button"
                  className={`view-option ${defaultView === 'grid' ? 'is-active' : ''}`}
                  onClick={() => setDefaultView('grid')}
                  aria-pressed={defaultView === 'grid'}
                >
                  <LayoutGrid size={13} aria-hidden="true" />
                  <span>{t.directoryView.grid}</span>
                </button>
                <button
                  type="button"
                  className={`view-option ${defaultView === 'orbit' ? 'is-active' : ''}`}
                  onClick={() => setDefaultView('orbit')}
                  aria-pressed={defaultView === 'orbit'}
                >
                  <Orbit size={13} aria-hidden="true" />
                  <span>{t.directoryView.orbit}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Effects & Motion */}
          <div className="settings-section">
            <h3 className="settings-section-title">{t.settings.sections.effects}</h3>

            <button
              type="button"
              className="settings-switch-row"
              role="switch"
              aria-checked={starfieldEnabled}
              onClick={toggleStarfield}
            >
              <div>
                <strong>{t.settings.starfieldLabel}</strong>
                <span>{t.settings.starfieldDesc}</span>
              </div>
              <span className={`switch-track ${starfieldEnabled ? 'is-on' : ''}`} aria-hidden="true">
                <span className="switch-thumb" />
              </span>
            </button>

            <button
              type="button"
              className="settings-switch-row"
              role="switch"
              aria-checked={tiltEnabled}
              onClick={toggleTilt}
            >
              <div>
                <strong>{t.settings.tiltLabel}</strong>
                <span>{t.settings.tiltDesc}</span>
              </div>
              <span className={`switch-track ${tiltEnabled ? 'is-on' : ''}`} aria-hidden="true">
                <span className="switch-thumb" />
              </span>
            </button>

            <button
              type="button"
              className="settings-switch-row"
              role="switch"
              aria-checked={reducedMotion}
              onClick={toggleReducedMotion}
            >
              <div>
                <strong>{t.settings.reducedMotionLabel}</strong>
                <span>{t.settings.reducedMotionDesc}</span>
              </div>
              <span className={`switch-track ${reducedMotion ? 'is-on' : ''}`} aria-hidden="true">
                <span className="switch-thumb" />
              </span>
            </button>

            {supportsVibrate && (
              <button
                type="button"
                className="settings-switch-row"
                role="switch"
                aria-checked={hapticEnabled}
                onClick={toggleHaptic}
              >
                <div>
                  <strong>{t.settings.hapticLabel}</strong>
                  <span>{t.settings.hapticDesc}</span>
                </div>
                <span className={`switch-track ${hapticEnabled ? 'is-on' : ''}`} aria-hidden="true">
                  <span className="switch-thumb" />
                </span>
              </button>
            )}
          </div>

          {/* Shortcuts */}
          <div className="settings-section">
            <h3 className="settings-section-title">{t.settings.sections.shortcuts}</h3>

            <button
              type="button"
              className="settings-shortcut-row"
              onClick={openCommandPalette}
            >
              <span className="settings-shortcut-meta">
                <Command size={15} aria-hidden="true" />
                <span>{t.shortcuts.items.commandPalette}</span>
              </span>
              <span className="shortcut-keys" aria-hidden="true">
                <kbd className="kbd-cap">{modKey}</kbd>
                <span className="shortcut-plus">+</span>
                <kbd className="kbd-cap">K</kbd>
              </span>
            </button>

            <button type="button" className="settings-shortcut-row" onClick={openShortcuts}>
              <span className="settings-shortcut-meta">
                <Keyboard size={15} aria-hidden="true" />
                <span>{t.shortcuts.items.keymap}</span>
              </span>
              <span className="shortcut-keys" aria-hidden="true">
                <kbd className="kbd-cap">{modKey}</kbd>
                <span className="shortcut-plus">+</span>
                <kbd className="kbd-cap">/</kbd>
              </span>
            </button>

            <div className={`settings-shortcut-record-row ${recordingShortcut ? 'is-recording' : ''}`}>
              <button
                type="button"
                className="settings-shortcut-record-btn"
                onClick={() => {
                  triggerHaptic(6)
                  setRecordingShortcut(!recordingShortcut)
                }}
              >
                <span className="settings-shortcut-meta">
                  <Star size={15} aria-hidden="true" />
                  <span>
                    {recordingShortcut
                      ? t.settings.recordingShortcut
                      : t.shortcuts.items.favoritesToggle}
                  </span>
                </span>
                <span className="shortcut-keys" aria-hidden="true">
                  {recordingShortcut ? (
                    <kbd className="kbd-cap kbd-recording">Esc</kbd>
                  ) : (
                    favShortcutParts.map((part, idx) => (
                      <span key={`${part}-${idx}`} className="shortcut-key-wrap">
                        {idx > 0 && <span className="shortcut-plus">+</span>}
                        <kbd className="kbd-cap">{part}</kbd>
                      </span>
                    ))
                  )}
                </span>
              </button>
              {!isDefaultFavShortcut && !recordingShortcut && (
                <button
                  type="button"
                  className="shortcut-reset-btn"
                  onClick={() => {
                    resetFavToggleShortcut()
                    showToast(t.settings.shortcutReset, 'info')
                  }}
                  title={t.settings.resetShortcutTitle}
                  aria-label={t.settings.resetShortcutTitle}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="settings-shortcut-grid">
              <button
                type="button"
                className={`settings-shortcut-pill ${defaultView === 'grid' ? 'is-active' : ''}`}
                onClick={() => setDefaultView('grid')}
              >
                <LayoutGrid size={13} aria-hidden="true" />
                <span>{t.directoryView.grid}</span>
                <kbd className="kbd-cap">{modKey}+G</kbd>
              </button>

              <button
                type="button"
                className={`settings-shortcut-pill ${defaultView === 'orbit' ? 'is-active' : ''}`}
                onClick={() => setDefaultView('orbit')}
              >
                <Orbit size={13} aria-hidden="true" />
                <span>{t.directoryView.orbit}</span>
                <kbd className="kbd-cap">{modKey}+O</kbd>
              </button>
            </div>
          </div>

          {/* Updates & Data */}
          <div className="settings-section">
            <h3 className="settings-section-title">{t.settings.sections.updates}</h3>

            <div className="settings-action-grid">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleCheckUpdates}
                disabled={checkingUpdates}
              >
                <RefreshCw
                  size={14}
                  className={checkingUpdates ? 'spin' : ''}
                  aria-hidden="true"
                />
                <span>{checkingUpdates ? t.settings.checkingUpdates : t.settings.checkUpdates}</span>
              </button>

              {canInstallPwa && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={promptInstallPwa}
                >
                  <Download size={14} aria-hidden="true" />
                  <span>{t.pwa.installApp}</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleClearCache}
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>{t.settings.clearCache}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleReset}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>{t.settings.resetDefaults}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
