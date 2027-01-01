import { useEffect, lazy, Suspense } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { CommandPalette } from './components/ui/CommandPalette'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { Loading } from './components/ui/Loading'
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
import { HomePage } from './pages/HomePage'
import { matchesShortcut } from './services/shortcutUtils'

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })))
const FavoritesPage = lazy(() =>
  import('./pages/FavoritesPage').then((m) => ({ default: m.FavoritesPage })),
)
const InstallPage = lazy(() =>
  import('./pages/InstallPage').then((m) => ({ default: m.InstallPage })),
)
const VerifyPage = lazy(() => import('./pages/VerifyPage').then((m) => ({ default: m.VerifyPage })))
const WebAppPage = lazy(() => import('./pages/WebAppPage').then((m) => ({ default: m.WebAppPage })))
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

function RouteLoadingFallback() {
  const { t } = useLanguage()
  return (
    <main className="container subpage-container">
      <Loading label={t.status.checking} />
    </main>
  )
}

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
        if (pathname === '/favorites') {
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

  return (
    <ErrorBoundary resetKey={pathname}>
      <GlobalShortcuts />
      <ScrollToTop />
      <StarfieldBackground />
      <div className="app-shell">
        <Header />

        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/verify/:appId" element={<VerifyPage />} />
            <Route path="/app/:appId/install" element={<InstallPage />} />
            <Route path="/app/:appId/*" element={<WebAppPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>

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
