import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useFx } from '../store.jsx'
import { Empty, Flag, Page, StarBtn, Tabs } from '../components/ui.jsx'
import { matches } from '../lib.js'

export default function Currencies() {
  const { currencies, favCur, toggleCur } = useFx()
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const list = currencies.filter((c) => (type === 'all' || c.type === type) && matches(c, q))
  return (
    <Page title="Currency directory" sub={`${currencies.length} currencies and assets available. Search by name, ISO code or country.`}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="relative block min-w-64 flex-1"><Search size={14} className="absolute left-3 top-3 text-mute" /><input className="input pl-8" placeholder="Try “shilling”, “JPY” or “Nigeria”" value={q} onChange={(e) => setQ(e.target.value)} /></span>
        <Tabs value={type} onChange={setType} options={[['all', 'All'], ['currency', 'Currencies'], ['metal', 'Metals'], ['crypto', 'Crypto']]} />
      </div>
      {list.length === 0 ? <Empty title="No match" text="Check the spelling or clear the search." /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => (
          <div key={c.code} className="card flex flex-col gap-2 p-4">
            <div className="flex items-start gap-3"><Flag cc={c.cc} className="mt-1 h-5 w-7" />
              <div className="min-w-0 flex-1"><p className="font-semibold">{c.code} <span className="font-normal text-mute">{c.symbol && `· ${c.symbol}`}</span></p><p className="truncate text-sm text-mute">{c.name}</p>{c.country && <p className="text-xs text-mute">{c.country}</p>}</div>
              <StarBtn on={favCur.includes(c.code)} onClick={() => toggleCur(c.code)} label={`${favCur.includes(c.code) ? 'Remove' : 'Save'} ${c.code}`} /></div>
            <div className="flex gap-2"><Link className="btn flex-1" to={`/converter?from=${c.code}`}>Convert</Link><Link className="btn flex-1" to={`/history?base=${c.code}`}>History</Link></div>
          </div>))}</div>
      )}
    </Page>
  )
}
