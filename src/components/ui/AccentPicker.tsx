import { useLanguage } from '../../hooks/useLanguage'
import { usePreferences } from '../../hooks/usePreferences'
import { ACCENT_PRESETS, DEFAULT_ACCENT_PRESET } from '../../i18n/preferencesContext'

export function AccentPicker() {
  const { t } = useLanguage()
  const { accent, setAccent } = usePreferences()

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
              className={`accent-dot-btn is-planet is-${preset.id} ${isActive ? 'is-active' : ''}`}
              style={{ background: preset.gradient }}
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
            className="accent-dot-btn is-planet aurora-swatch is-active"
            onClick={() => setAccent(DEFAULT_ACCENT_PRESET)}
            aria-label={`${t.accent.label}: ${t.accent.aurora}`}
            aria-pressed="true"
            title={t.accent.aurora}
          />
        )}
      </div>
    </div>
  )
}
