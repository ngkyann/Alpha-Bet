import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AlphabetGrid } from '../components/alphabet/AlphabetGrid'
import { AppQuickSheet } from '../components/app/AppQuickSheet'
import { SpotlightCard } from '../components/app/SpotlightCard'
import { PageContainer } from '../components/layout/PageContainer'
import { Button } from '../components/ui/Button'
import { useFavorites } from '../hooks/useFavorites'
import { useLanguage } from '../hooks/useLanguage'
import { usePreferences } from '../hooks/usePreferences'
import { useRecentApps } from '../hooks/useRecentApps'
import { useToast } from '../hooks/useToast'
import {
  APPS,
  AVAILABLE_APPS,
  formatOrder,
  probeWebApp,
  subscribeProbeUpdates,
} from '../services/appRegistry'
import { triggerHaptic } from '../services/haptics'
import { formatShortcut } from '../services/shortcutUtils'
import type { GreekApp, WebBuildInfo } from '../types/app'

export function FavoritesPage() {
  const { t } = useLanguage()
  const { showToast } = useToast()
  const { favToggleShortcut } = usePreferences()
  const { favoriteIds, clearFavorites } = useFavorites()
  const { recordRecent } = useRecentApps()
  const [selectedApp, setSelectedApp] = useState<GreekApp | null>(null)
  const [liveWebMap, setLiveWebMap] = useState<Record<string, WebBuildInfo>>({})
  const [probeRevision, setProbeRevision] = useState(0)

  useEffect(() => {
    return subscribeProbeUpdates(() => {
      setProbeRevision((count) => count + 1)
    })
  }, [])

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
  }, [probeRevision])

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  const liveWebIds = useMemo(() => {
    const ids = new Set<string>()
    for (const [id, info] of Object.entries(liveWebMap)) {
      if (info.status === 'live') ids.add(id)
    }
    return ids
  }, [liveWebMap])

  const favoriteApps = useMemo(() => {
    return favoriteIds
      .map((id) => APPS.find((app) => app.id === id))
      .filter((app): app is GreekApp => Boolean(app))
  }, [favoriteIds])

  const activeFavorites = useMemo(
    () => favoriteApps.filter((app) => app.available),
    [favoriteApps],
  )
  const upcomingFavorites = useMemo(
    () => favoriteApps.filter((app) => !app.available),
    [favoriteApps],
  )

  const handleClearAll = () => {
    triggerHaptic(8)
    clearFavorites()
    showToast(t.favorites.clearedToast, 'info')
  }

  const shortcutLabel = formatShortcut(favToggleShortcut)

  return (
    <PageContainer title={t.titles.favorites} robots="noindex, follow">
      <section className="hero-panel favorites-hero">
        <div className="hero-intro">
          <span className="eyebrow">
            <Star size={12} fill="currentColor" aria-hidden="true" />
            {t.favorites.eyebrow}
          </span>
          <h1>
            {t.favorites.title}
            <span className="accent-dot">.</span>
          </h1>
          <p className="hero-copy">{t.favorites.subtitle(shortcutLabel)}</p>
          <div className="hero-stats">
            <span>
              <strong>{formatOrder(favoriteApps.length)}</strong> {t.favorites.savedCount}
            </span>
            <span>
              <strong>{shortcutLabel}</strong> {t.favorites.quickSwitchHint}
            </span>
          </div>
        </div>

        <div className="favorites-hero-actions">
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{t.actions.backToDirectory}</span>
          </Link>
          {favoriteApps.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearAll}>
              <Trash2 size={14} aria-hidden="true" />
              <span>{t.favorites.clearAll}</span>
            </button>
          )}
        </div>
      </section>

      {favoriteApps.length === 0 ? (
        <section className="panel-card favorites-empty">
          <div className="favorites-empty-icon" aria-hidden="true">
            <Star size={26} />
          </div>
          <h2>{t.favorites.emptyTitle}</h2>
          <p>{t.favorites.emptyBody}</p>
          <Button kind="link" to="/" variant="primary">
            {t.actions.exploreDirectory}
          </Button>
        </section>
      ) : (
        <>
          {activeFavorites.length > 0 && (
            <section className="spotlight-section" aria-labelledby="fav-active-heading">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">{t.favorites.activeEyebrow}</span>
                  <h2 id="fav-active-heading">{t.favorites.activeHeading}</h2>
                </div>
                <span className="count">{formatOrder(activeFavorites.length)}</span>
              </div>

              <div className="spotlight-grid">
                {activeFavorites.map((app, index) => (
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

          {upcomingFavorites.length > 0 && (
            <section className="directory" aria-labelledby="fav-upcoming-heading">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">{t.favorites.upcomingEyebrow}</span>
                  <h2 id="fav-upcoming-heading">{t.favorites.upcomingHeading}</h2>
                </div>
                <span className="count">{formatOrder(upcomingFavorites.length)}</span>
              </div>

              <AlphabetGrid
                apps={upcomingFavorites}
                liveWebIds={liveWebIds}
                favoriteIds={favoriteSet}
                query=""
                onSelect={(app) => {
                  triggerHaptic(6)
                  setSelectedApp(app)
                }}
                onReset={() => {}}
              />
            </section>
          )}
        </>
      )}

      <AppQuickSheet
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
        onRecordRecent={recordRecent}
      />
    </PageContainer>
  )
}
