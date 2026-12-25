import { Route, Routes } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { CommandPalette } from './components/ui/CommandPalette'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { SettingsModal } from './components/ui/SettingsModal'
import { StarfieldBackground } from './components/ui/StarfieldBackground'
import { ToastProvider } from './components/ui/ToastProvider'
import { LanguageProvider } from './i18n/LanguageProvider'
import { PreferencesProvider } from './i18n/PreferencesProvider'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { InstallPage } from './pages/InstallPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { VerifyPage } from './pages/VerifyPage'
import { WebAppPage } from './pages/WebAppPage'

export default function App() {
  return (
    <LanguageProvider>
      <PreferencesProvider>
        <ToastProvider>
          <ErrorBoundary>
            <ScrollToTop />
            <StarfieldBackground />
            <div className="app-shell">
              <Header />

              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/verify/:appId" element={<VerifyPage />} />
                <Route path="/app/:appId/install" element={<InstallPage />} />
                <Route path="/app/:appId/*" element={<WebAppPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>

              <Footer />
              <CommandPalette />
              <SettingsModal />
            </div>
          </ErrorBoundary>
        </ToastProvider>
      </PreferencesProvider>
    </LanguageProvider>
  )
}
