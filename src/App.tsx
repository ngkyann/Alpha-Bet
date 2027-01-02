import { useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { CommandPalette } from './components/ui/CommandPalette'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { PlanetBackdrop } from './components/ui/PlanetBackdrop'
import { SettingsModal } from './components/ui/SettingsModal'
import { ShortcutsModal } from './components/ui/ShortcutsModal'
import { StarfieldBackground } from './components/ui/StarfieldBackground'
import { ToastProvider } from './components/ui/ToastProvider'
import { useLanguage } from './hooks/useLanguage'
import { useOverlay } from './hooks/useOverlay'
import { usePreferences } from './hooks/usePreferences'
import { useToast } from './hooks/useToast'
import { LanguageProvider } from './i18n/LanguageProvider'
import { PreferencesProvider } from './i18n/PreferencesProvider'
import { RouteActiveContext } from './i18n/routeActiveContext'
import { AboutPage } from './pages/AboutPage'
import { FavoritesPage } from './pages/FavoritesPage'
import { HomePage } from './pages/HomePage'
import { InstallPage } from './pages/InstallPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { VerifyPage } from './pages/VerifyPage'
import { WebAppPage } from './pages/WebAppPage'
import { matchesShortcut } from './services/shortcutUtils'

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  )
}

function GlobalShortcuts() {
  const { defaultView, setDefaultView, favToggleShortcut } = usePreferences()
  const { closeCommandPalette, closeSettings, closeShortcuts, recordingShortcut } = useOverlay()
  const { t } = useLanguage()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (recordingShortcut || isEditableTarget(event.target)) return

      if (matchesShortcut(event, favToggleShortcut)) {
        event.preventDefault()
        closeCommandPalette()
        closeSettings()
        closeShortcuts()
        const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
        if (normalizedPath === '/favorites') {
          navigate('/')
          showToast(t.favorites.switchedDirectory, 'info')
        } else {
          navigate('/favorites')
          showToast(t.favorites.switchedFavorites, 'info')
        }
        return
      }

      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
      const key = event.key.toLowerCase()
      if (key === 'g' || key === 'o') {
        event.preventDefault()
        const targetView = key === 'g' ? 'grid' : 'orbit'
        closeCommandPalette()
        closeSettings()
        closeShortcuts()
        const changed = defaultView !== targetView || pathname !== '/'
        setDefaultView(targetView)
        if (pathname !== '/') navigate('/')
        if (changed) {
          showToast(
            targetView === 'grid'
              ? t.directoryView.switchedGrid
              : t.directoryView.switchedOrbit,
            'info',
          )
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    closeCommandPalette,
    closeSettings,
    closeShortcuts,
    defaultView,
    favToggleShortcut,
    navigate,
    pathname,
    recordingShortcut,
    setDefaultView,
    showToast,
    t.directoryView.switchedGrid,
    t.directoryView.switchedOrbit,
    t.favorites.switchedDirectory,
    t.favorites.switchedFavorites,
  ])

  return null
}

function AppShell() {
  const { pathname } = useLocation()
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  const isHome = normalizedPath === '/'
  const isFavorites = normalizedPath === '/favorites'
  const isAbout = normalizedPath === '/about'
  const isPrimaryTab = isHome || isFavorites || isAbout

  return (
    <ErrorBoundary resetKey={pathname}>
      <GlobalShortcuts />
      <ScrollToTop />
      <PlanetBackdrop />
      <StarfieldBackground />
      <div className="app-shell">
        <Header />

        <div className="route-keepalive-stage">
          <div
            className={`route-keepalive-pane ${isHome ? 'is-active' : 'is-inactive'}`}
            aria-hidden={!isHome}
            inert={!isHome}
          >
            <RouteActiveContext.Provider value={isHome}>
              <HomePage />
            </RouteActiveContext.Provider>
          </div>
          <div
            className={`route-keepalive-pane ${isFavorites ? 'is-active' : 'is-inactive'}`}
            aria-hidden={!isFavorites}
            inert={!isFavorites}
          >
            <RouteActiveContext.Provider value={isFavorites}>
              <FavoritesPage />
            </RouteActiveContext.Provider>
          </div>
          <div
            className={`route-keepalive-pane ${isAbout ? 'is-active' : 'is-inactive'}`}
            aria-hidden={!isAbout}
            inert={!isAbout}
          >
            <RouteActiveContext.Provider value={isAbout}>
              <AboutPage />
            </RouteActiveContext.Provider>
          </div>

          {!isPrimaryTab && (
            <RouteActiveContext.Provider value={true}>
              <Routes>
                <Route path="/verify/:appId" element={<VerifyPage />} />
                <Route path="/app/:appId/install" element={<InstallPage />} />
                <Route path="/app/:appId/*" element={<WebAppPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </RouteActiveContext.Provider>
          )}
        </div>

        <Footer />
        <CommandPalette />
        <SettingsModal />
        <ShortcutsModal />
      </div>
    </ErrorBoundary>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <PreferencesProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </PreferencesProvider>
    </LanguageProvider>
  )
}
