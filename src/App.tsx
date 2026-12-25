import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { CommandPalette } from './components/ui/CommandPalette'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { Loading } from './components/ui/Loading'
import { SettingsModal } from './components/ui/SettingsModal'
import { StarfieldBackground } from './components/ui/StarfieldBackground'
import { ToastProvider } from './components/ui/ToastProvider'
import { useLanguage } from './hooks/useLanguage'
import { LanguageProvider } from './i18n/LanguageProvider'
import { PreferencesProvider } from './i18n/PreferencesProvider'
import { HomePage } from './pages/HomePage'

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })))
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

function AppShell() {
  const { pathname } = useLocation()

  return (
    <ErrorBoundary resetKey={pathname}>
      <ScrollToTop />
      <StarfieldBackground />
      <div className="app-shell">
        <Header />

        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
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
