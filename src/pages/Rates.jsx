import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { getLatest } from '../api.js'
import { useAsync, useFx } from '../store.jsx'
import { Cur, CurrencySelect, Empty, ErrorBox, Loading, Note, Page, StarBtn } from '../components/ui.jsx'
import { matches, num } from '../lib.js'

export default function Rates() {
  const { byCode, isFavPair, togglePair } = useFx()
  const [base, setBase] = useState('USD')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('code')
  const { data, loading, error, reload } = useAsync(() => getLatest(base), [base])
  const rows = useMemo(() => {
    if (!data) return []
    const r = Object.entries(data.rates).filter(([c]) => c !== base && byCode[c]).map(([code, rate]) => ({ ...byCode[code], rate }))
      .filter((c) => matches(c, q))
    const by = { code: (a, b) => a.code.localeCompare(b.code), name: (a, b) => a.name.localeCompare(b.name), high: (a, b) => b.rate - a.rate, low: (a, b) => a.rate - b.rate }
    return r.sort(by[sort])
  }, [data, q, sort, byCode, base])
  return (
    <Page title="Live exchange rates" sub="Latest published reference rate for every currency against your chosen base. “Live” here means the most recent daily publication.">
      <div className="card grid gap-3 p-4 md:grid-cols-3">
        <CurrencySelect label="Base currency" value={base} onChange={setBase} />
        <label className="block"><span className="mb-1 block text-xs font-medium text-mute">Filter</span><span className="relative block"><Search size={14} className="absolute left-3 top-3 text-mute" /><input className="input pl-8" placeholder="Name, code or country" value={q} onChange={(e) => setQ(e.target.value)} /></span></label>
        <label className="block"><span className="mb-1 block text-xs font-medium text-mute">Sort by</span>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}><option value="code">Code (A–Z)</option><option value="name">Name (A–Z)</option><option value="high">Rate, high to low</option><option value="low">Rate, low to high</option></select></label>
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : rows.length === 0 ? <Empty title="No currencies match" text="Try a different name, code or country." /> : (
        <div className="card overflow-hidden">
          <p className="border-b border-line px-4 py-2 text-xs text-mute">{rows.length} currencies · 1 {base} equals</p>
          <div className="max-h-[70vh] overflow-auto"><table className="w-full text-sm">
            <thead className="sticky top-0 bg-paper text-left text-xs text-mute"><tr><th className="px-4 py-2">Currency</th><th className="hidden px-4 py-2 sm:table-cell">Country</th><th className="px-4 py-2 text-right">Rate</th><th className="hidden px-4 py-2 text-right md:table-cell">Inverse</th><th className="px-2 py-2"><span className="sr-only">Favourite</span></th></tr></thead>
            <tbody>{rows.map((c) => (
              <tr key={c.code} className="border-t border-line hover:bg-moss-soft/40">
                <td className="px-4 py-2"><Link to={`/converter?from=${base}&to=${c.code}`} className="block"><Cur code={c.code} /><span className="block text-xs text-mute">{c.name}</span></Link></td>
                <td className="hidden px-4 py-2 text-mute sm:table-cell">{c.country || '—'}</td>
                <td className="num px-4 py-2 text-right font-medium">{num(c.rate)}</td>
                <td className="num hidden px-4 py-2 text-right text-mute md:table-cell">{num(1 / c.rate)}</td>
                <td className="px-2 py-2"><StarBtn on={isFavPair(base, c.code)} onClick={() => togglePair(base, c.code)} label={`Save ${base}/${c.code}`} /></td>
              </tr>))}</tbody>
          </table></div>
        </div>
      )}
      <Note date={data?.date} />
    </Page>
  )
}
