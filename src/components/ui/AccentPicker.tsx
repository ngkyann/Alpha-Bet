import { Command, Download, Smartphone, Vibrate } from 'lucide-react'
import { useLanguage } from '../../hooks/useLanguage'
import { usePreferences } from '../../hooks/usePreferences'
import { ACCENT_PRESETS } from '../../i18n/preferencesContext'

export function AccentPicker() {
  const { t } = useLanguage()
  const {
    accent,
    setAccent,
    hapticEnabled,
    toggleHaptic,
    openCommandPalette,
    canInstallPwa,
    promptInstallPwa,
  } = usePreferences()
  const supportsVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'

  return (
    <div className="prefs-strip">
      <div className="accent-swatches" role="group" aria-label={t.accent.label}>
        {ACCENT_PRESETS.map((preset) => {
          const isActive = accent === preset.id
          const name = t.accent[preset.id]
          return (
            <button
              key={preset.id}
              type="button"
              className={`accent-dot-btn ${isActive ? 'is-active' : ''}`}
              style={{ backgroundColor: preset.swatch }}
              onClick={() => setAccent(preset.id)}
              aria-label={`${t.accent.label}: ${name}`}
              aria-pressed={isActive}
              title={name}
            />
          )
        })}
        {accent === 'aurora' && (
          <button
            type="button"
            className="accent-dot-btn aurora-swatch is-active"
            onClick={() => setAccent('indigo')}
            aria-label={`${t.accent.label}: ${t.accent.aurora}`}
            aria-pressed="true"
            title={t.accent.aurora}
          />
        )}
      </div>

      <div className="prefs-quick-actions">
        {canInstallPwa && (
          <button
            type="button"
            className="prefs-chip is-active"
            onClick={promptInstallPwa}
            aria-label={t.pwa.commandLabel}
          >
            <Download size={13} aria-hidden="true" />
            <span>{t.pwa.installApp}</span>
          </button>
        )}

        {supportsVibrate && (
          <button
            type="button"
            className={`prefs-chip ${hapticEnabled ? 'is-active' : ''}`}
            onClick={toggleHaptic}
            aria-pressed={hapticEnabled}
            aria-label={hapticEnabled ? t.haptic.enabled : t.haptic.disabled}
            title={hapticEnabled ? t.haptic.enabled : t.haptic.disabled}
          >
            {hapticEnabled ? <Vibrate size={13} aria-hidden="true" /> : <Smartphone size={13} aria-hidden="true" />}
            <span>{hapticEnabled ? t.haptic.enabled : t.haptic.disabled}</span>
          </button>
        )}

        <button
          type="button"
          className="prefs-chip"
          onClick={openCommandPalette}
          aria-label={t.command.dialogLabel}
        >
          <Command size={13} aria-hidden="true" />
          <span>{t.command.trigger}</span>
          <kbd className="prefs-kbd" aria-hidden="true">
            Ctrl+K
          </kbd>
        </button>
      </div>
    </div>
  )
}
