import { useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { LayoutDashboard, ArrowLeftRight, Table2, GitCompare, LineChart, Globe2, Calculator, Star, Menu, X } from 'lucide-react'
import { useFx } from './store.jsx'
import { ErrorBox, Loading, Note } from './components/ui.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Converter from './pages/Converter.jsx'
import Rates from './pages/Rates.jsx'
import Compare from './pages/Compare.jsx'
import History from './pages/History.jsx'
import Currencies from './pages/Currencies.jsx'
import MultiCalc from './pages/MultiCalc.jsx'
import Favourites from './pages/Favourites.jsx'

const NAV = [['/', 'Dashboard', LayoutDashboard], ['/converter', 'Converter', ArrowLeftRight], ['/rates', 'Live rates', Table2], ['/compare', 'Compare', GitCompare], ['/history', 'History', LineChart], ['/currencies', 'Currencies', Globe2], ['/calculator', 'Multi-calculator', Calculator], ['/favourites', 'Favourites', Star]]

export default function App() {
  const [open, setOpen] = useState(false)
  const { currencies, error, reload } = useFx()
  const { pathname } = useLocation()
  const links = NAV.map(([to, label, Icon]) => (
    <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-moss text-white' : 'text-ink hover:bg-moss-soft'}`}><Icon size={17} />{label}</NavLink>
  ))
  return (
    <div className="min-h-screen lg:flex">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur lg:hidden">
        <span className="font-display text-xl font-bold text-moss">Rateboard</span>
        <button className="btn" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </header>
      <aside className={`${open ? 'block' : 'hidden'} border-b border-line bg-white p-3 lg:sticky lg:top-0 lg:block lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-4`}>
        <div className="mb-6 hidden px-3 lg:block"><p className="font-display text-2xl font-bold text-moss">Rateboard</p><p className="text-xs text-mute">Daily reference exchange rates</p></div>
        <nav className="space-y-1" aria-label="Main">{links}</nav>
      </aside>
      <main key={pathname} className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl space-y-8">
          {error ? <ErrorBox error={error} onRetry={reload} /> : !currencies ? <Loading text="Loading currencies…" /> : (
            <Routes>
              <Route path="/" element={<Dashboard />} /><Route path="/converter" element={<Converter />} /><Route path="/rates" element={<Rates />} />
              <Route path="/compare" element={<Compare />} /><Route path="/history" element={<History />} /><Route path="/currencies" element={<Currencies />} />
              <Route path="/calculator" element={<MultiCalc />} /><Route path="/favourites" element={<Favourites />} />
              <Route path="*" element={<div className="card p-10 text-center">Page not found. Pick a section from the menu.</div>} />
            </Routes>
          )}
          <footer className="border-t border-line pt-4"><Note source /></footer>
        </div>
      </main>
    </div>
  )
}
