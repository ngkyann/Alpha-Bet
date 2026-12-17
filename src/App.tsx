import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Check, Download, Laptop, Menu, Moon, Search, Smartphone, Sun, Monitor, X } from 'lucide-react'

type Platform = 'web' | 'android' | 'windows'
type GreekApp = { id: string; name: string; symbol: string; available: boolean; version?: string; platforms: Platform[] }

const apps: GreekApp[] = [
  { id:'alpha', name:'Alpha', symbol:'Α', available:true, version:'1.0.0', platforms:['web','android','windows'] },
  { id:'beta', name:'Beta', symbol:'Β', available:false, platforms:[] },
  { id:'gamma', name:'Gamma', symbol:'Γ', available:false, platforms:[] },
  { id:'delta', name:'Delta', symbol:'Δ', available:false, platforms:[] },
  { id:'epsilon', name:'Epsilon', symbol:'Ε', available:false, platforms:[] },
  { id:'zeta', name:'Zeta', symbol:'Ζ', available:false, platforms:[] },
  { id:'eta', name:'Eta', symbol:'Η', available:false, platforms:[] },
  { id:'theta', name:'Theta', symbol:'Θ', available:true, version:'1.0.0', platforms:['web','android'] },
  { id:'iota', name:'Iota', symbol:'Ι', available:false, platforms:[] },
  { id:'kappa', name:'Kappa', symbol:'Κ', available:false, platforms:[] },
  { id:'lambda', name:'Lambda', symbol:'Λ', available:false, platforms:[] },
  { id:'mu', name:'Mu', symbol:'Μ', available:false, platforms:[] },
  { id:'nu', name:'Nu', symbol:'Ν', available:false, platforms:[] },
  { id:'xi', name:'Xi', symbol:'Ξ', available:false, platforms:[] },
  { id:'omicron', name:'Omicron', symbol:'Ο', available:false, platforms:[] },
  { id:'pi', name:'Pi', symbol:'Π', available:false, platforms:[] },
  { id:'rho', name:'Rho', symbol:'Ρ', available:false, platforms:[] },
  { id:'sigma', name:'Sigma', symbol:'Σ', available:false, platforms:[] },
  { id:'tau', name:'Tau', symbol:'Τ', available:false, platforms:[] },
  { id:'upsilon', name:'Upsilon', symbol:'Υ', available:false, platforms:[] },
  { id:'phi', name:'Phi', symbol:'Φ', available:false, platforms:[] },
  { id:'chi', name:'Chi', symbol:'Χ', available:false, platforms:[] },
  { id:'psi', name:'Psi', symbol:'Ψ', available:false, platforms:[] },
  { id:'omega', name:'Omega', symbol:'Ω', available:false, platforms:[] },
]

function Header() {
  const [theme, setTheme] = useState(() => localStorage.getItem('alpha-bet-theme') || 'system')
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => { document.documentElement.dataset.theme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme }
    apply()
    media.addEventListener('change', apply)
    localStorage.setItem('alpha-bet-theme', theme)
    return () => media.removeEventListener('change', apply)
  }, [theme])
  const cycleTheme = () => setTheme(current => current === 'system' ? 'light' : current === 'light' ? 'dark' : 'system')
  const ThemeIcon = theme === 'system' ? Monitor : theme === 'light' ? Sun : Moon
  return <header className="topbar">
    <Link to="/" className="brand"><span className="brand-mark">α</span><span>Alpha-Bet</span></Link>
    <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
      <Link to="/" onClick={() => setMenuOpen(false)}>Directory</Link>
      <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
    </nav>
    <div className="header-actions">
      <button className="icon-button" onClick={cycleTheme} aria-label={`Theme: ${theme}`} title={`Theme: ${theme}`}><ThemeIcon size={18}/></button>
      <button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X size={19}/> : <Menu size={19}/>}</button>
    </div>
  </header>
}

function HomePage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const filtered = useMemo(() => apps.filter(app => `${app.name} ${app.id}`.toLowerCase().includes(query.toLowerCase())), [query])
  return <main className="container">
    <section className="hero">
      <span className="eyebrow"><span className="eyebrow-dot"/> THE ALPHA ECOSYSTEM</span>
      <h1>Explore the Greek alphabet<span className="accent-dot">.</span></h1>
      <p className="hero-copy">A central place to discover and access applications.</p>
      <label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search applications..." /><kbd>/</kbd></label>
    </section>
    <section className="directory">
      <div className="section-heading"><div><span className="eyebrow">DISCOVER</span><h2>Application directory</h2></div><span className="count">{filtered.length.toString().padStart(2,'0')} / 24</span></div>
      <div className="alphabet-grid">
        {filtered.map(app => <button key={app.id} className={`alphabet-item ${app.available ? 'is-available' : 'is-unavailable'}`} onClick={() => navigate(`/verify/${app.id}`)} aria-label={`View ${app.name}`}>
          <span className="greek-letter">{app.symbol}</span>
          <span className="letter-name">{app.name}</span>
          <span className="availability">{app.available ? <><i/> Available</> : 'Coming soon'}</span>
        </button>)}
      </div>
      {filtered.length === 0 && <p className="empty-state">No applications found for “{query}”.</p>}
    </section>
  </main>
}

function BackLink({ to = '/' as string, children = 'Back to directory' }: { to?: string; children?: string }) {
  return <Link to={to} className="back-link"><ArrowLeft size={16}/>{children}</Link>
}

function VerifyPage() {
  const { appId = '' } = useParams()
  const app = apps.find(item => item.id === appId)
  if (!app) return <main className="container narrow"><BackLink/><h1>Application not found</h1></main>
  if (!app.available) return <main className="container narrow"><BackLink/><section className="message-panel"><span className="large-greek">{app.symbol}</span><h1>{app.name}</h1><p>This application has not been released yet.</p><span className="status-pill muted-pill">Coming soon</span></section></main>
  return <main className="container narrow">
    <BackLink/>
    <section className="verify-layout">
      <div className="verify-heading"><span className="large-greek">{app.symbol}</span><div><span className="eyebrow">APPLICATION</span><h1>{app.name}</h1><p>You're about to open this application.</p></div></div>
      <div className="info-list"><div><span>Status</span><strong className="status-text"><i/> Available</strong></div><div><span>Version</span><strong>{app.version}</strong></div><div><span>Platforms</span><strong>{app.platforms.map(p => p === 'web' ? 'Web' : p === 'android' ? 'Android' : 'Windows').join(' · ')}</strong></div></div>
      <div className="action-stack"><Link className="primary-button" to={`/app/${app.id}/`}>Open {app.name}<ArrowUpRight size={17}/></Link><Link className="secondary-button" to={`/app/${app.id}/install`}>Download<Download size={17}/></Link></div>
      <p className="fine-print">You can return to Alpha-Bet at any time.</p>
    </section>
  </main>
}

function InstallPage() {
  const { appId = '' } = useParams()
  const app = apps.find(item => item.id === appId)
  if (!app || !app.available) return <main className="container narrow"><BackLink/><h1>Downloads unavailable</h1></main>
  const platformRows = [
    { id:'android' as const, title:'Android', detail:'Android application package', file:`${app.id}.apk`, Icon:Smartphone },
    { id:'windows' as const, title:'Windows', detail:'Windows installer or package', file:`${app.id}-windows.zip`, Icon:Laptop },
  ].filter(row => app.platforms.includes(row.id))
  return <main className="container narrow">
    <BackLink to={`/verify/${app.id}`} children={`Back to ${app.name}`}/>
    <div className="page-intro"><span className="large-greek">{app.symbol}</span><div><span className="eyebrow">DOWNLOAD CENTER</span><h1>{app.name}</h1><p>Latest release · v{app.version}</p></div></div>
    <div className="download-list">{platformRows.map(row => <div className="download-row" key={row.id}><div className="platform-icon"><row.Icon size={21}/></div><div className="platform-copy"><strong>{row.title}</strong><span>{row.detail}</span></div><a className="download-button" href={`/downloads/${app.id}/${row.file}`}><Download size={15}/> Download</a></div>)}</div>
    <p className="fine-print">Only officially published versions are listed. Download links will become active after release files are connected.</p>
  </main>
}

function WebAppPage() {
  const { appId = '' } = useParams()
  const app = apps.find(item => item.id === appId)
  if (!app || !app.available || !app.platforms.includes('web')) return <main className="container narrow"><BackLink/><h1>Web version unavailable</h1></main>
  return <main className="container narrow">
    <BackLink to={`/verify/${app.id}`} children={`Back to ${app.name}`}/>
    <section className="web-placeholder"><span className="large-greek">{app.symbol}</span><span className="eyebrow">WEB APPLICATION</span><h1>{app.name}</h1><p>The Flutter Web release will be mounted at this route when its build is published.</p><div className="notice"><Check size={17}/> Route is ready. Flutter Web files are not connected yet.</div><Link className="secondary-button" to={`/app/${app.id}/install`}>View downloads<Download size={16}/></Link></section>
  </main>
}

function AboutPage() {
  return <main className="container narrow"><BackLink/><span className="eyebrow">ABOUT THE PROJECT</span><h1>Alpha-Bet</h1><p className="body-copy">A central hub for discovering, accessing and downloading applications in the Alpha ecosystem.</p></main>
}
function NotFoundPage() {
  return <main className="container narrow"><span className="eyebrow">404 · NOT FOUND</span><h1>This page doesn't exist.</h1><BackLink/></main>
}

export default function App() {
  return (
    <>
      <Header />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/verify/:appId" element={<VerifyPage />} />
        <Route path="/app/:appId/install" element={<InstallPage />} />
        <Route path="/app/:appId/*" element={<WebAppPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <footer className="footer">
        <span>α&nbsp; Alpha-Bet</span>
        <span>Central hub for the Alpha ecosystem.</span>
        <span>© 2026</span>
      </footer>
    </>
  )
}