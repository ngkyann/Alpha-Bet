import { Route, Routes } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { LanguageProvider } from './i18n/LanguageProvider'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { InstallPage } from './pages/InstallPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { VerifyPage } from './pages/VerifyPage'
import { WebAppPage } from './pages/WebAppPage'

export default function App() {
  return (
    <LanguageProvider>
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
      </div>
    </LanguageProvider>
  )
}
