import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { DataProvider, useData } from './context/DataContext'
import { ReviewProvider } from './context/ReviewContext'
import { FilterProvider } from './context/FilterContext'
import './styles/index.css'
import './styles/policyPolish.css'

const Explorer = lazy(() => import('./explore/Explorer'))
const Developments = lazy(() => import('./explore/Developments'))
const Overview = lazy(() => import('./overview/Overview'))
const HeatmapPage = lazy(() => import('./pages/HeatmapPage'))
const DatabasePage = lazy(() => import('./pages/DatabasePage'))
const SignalsPage = lazy(() => import('./pages/SignalsPage'))
const ReviewPage = lazy(() => import('./pages/ReviewPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const EditorPage = lazy(() => import('./pages/EditorPage'))

function formatDate(iso: string | null) {
  if (!iso) return ''
  try {
    return (
      new Date(iso).toLocaleString('en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
        hourCycle: 'h23',
      }) + ' UTC'
    )
  } catch {
    return iso
  }
}

function Header() {
  const { lastUpdated } = useData()

  const links = [
    { to: '/', label: 'Overview' },
    ...[
      'Markets',
      'Developments',
      'Consultations',
      'Legislation',
      'Enforcement',
      'Political intelligence',
      'Timeline',
      'Add signal',
    ].map((label, i) => ({
      label,
      to:
        '/explore/' +
        [
          'markets',
          'developments',
          'consultations',
          'legislation',
          'enforcement',
          'people',
          'timeline',
          'inbox',
        ][i],
    })),
    { to: '/database', label: 'Database' },
    { to: '/signals', label: 'Signals' },
    { to: '/review', label: 'Review' },
    { to: '/register', label: 'Register' },
    { to: '/heatmap', label: 'Legacy map' },
    { to: '/editor', label: 'Edit scores' },
  ]
  return (
    <header className="mast">
      <div>
        <div className="brand">
          <img
            src={import.meta.env.BASE_URL + 'favicon.svg'}
            alt=""
            width="34"
            height="34"
          />
          Global Trust &amp; Safety Dashboard
        </div>
        <details className="classic">
          <summary>Legacy tools</summary>
          <div>
            {links.slice(9).map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={(e) =>
                  e.currentTarget.closest('details')?.removeAttribute('open')
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
        </details>
        <nav aria-label="Main">
          {links.slice(0, 9).map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/explore/coverage">Coverage audit</NavLink>
        </nav>
        {lastUpdated && (
          <span className="sr-only">
            Original register source refreshed {formatDate(lastUpdated)}
          </span>
        )}
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
          <p>Global Trust &amp; Safety Dashboard</p>
          <p>
            158 markets · Global policy intelligence
          </p>
        </div>
      </div>
    </footer>
  )
}

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh] text-slate-500">
      Loading page…
    </div>
  )
}

function AppContent() {
  return (
    <div className="min-h-screen flex flex-col">
      <a className="skip-link" href="#dashboard-main">Skip to main content</a>
      <Header />
      <main id="dashboard-main" tabIndex={-1} className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/explore/developments" element={<Developments />} />
            <Route path="/explore/:view/:id?" element={<Explorer />} />
            <Route path="/heatmap" element={<HeatmapPage />} />
            <Route path="/database" element={<DatabasePage />} />
            <Route path="/signals" element={<SignalsPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/editor" element={<EditorPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  return (
    <DataProvider>
      <ReviewProvider>
        <FilterProvider>
          <BrowserRouter basename={routerBasename || undefined}>
            <AppContent />
          </BrowserRouter>
        </FilterProvider>
      </ReviewProvider>
    </DataProvider>
  )
}
