import { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from 'recharts'
import { X } from 'lucide-react'
import { getSeries, daysAgo } from '../api.js'
import { useAsync } from '../store.jsx'
import { CurrencySelect, Cur, Empty, ErrorBox, Loading, Note, Page, Pct, Tabs, PERIODS } from '../components/ui.jsx'
import { num, stats, fmtDate } from '../lib.js'

export const COLORS = ['#1f6f5b', '#e0a82e', '#b42318', '#3b6fd4', '#8b5cf6', '#0e9bb0']

export default function Compare() {
  const [base, setBase] = useState('USD')
  const [quotes, setQuotes] = useState(['EUR', 'GBP', 'KES', 'JPY'])
  const [period, setPeriod] = useState('3M')
  const [mode, setMode] = useState('index')
  const days = PERIODS.find(([k]) => k === period)[1]
  const qs = quotes.filter((q) => q !== base)
  const { data, loading, error, reload } = useAsync(async () => (qs.length ? getSeries(base, qs, daysAgo(days), undefined, days > 200 ? 'week' : undefined) : []), [base, qs.join(), days])
  const st = Object.fromEntries(qs.map((q) => [q, data && stats(data, q)]))
  const chart = (data || []).map((r) => { const o = { date: r.date }; qs.forEach((q) => { o[q] = mode === 'index' && st[q] && r[q] != null ? (r[q] / st[q].first) * 100 : r[q] }); return o })
  return (
    <Page title="Compare currencies" sub="Measure several currencies against one base. Indexed view starts every line at 100 so currencies with very different rates can be compared on one scale.">
      <div className="card space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <CurrencySelect label="Compare against" value={base} onChange={setBase} />
          {quotes.length < 6 && <CurrencySelect label="Add a currency (up to 6)" value="" onChange={(c) => setQuotes((q) => [...new Set([...q, c])])} exclude={[base, ...quotes]} />}
        </div>
        <div className="flex flex-wrap gap-2">{qs.map((q, i) => <span key={q} className="inline-flex items-center gap-2 rounded-full border border-line py-1 pl-3 pr-1 text-sm"><span className="size-2.5 rounded-full" style={{ background: COLORS[i] }} /><Cur code={q} /><button aria-label={`Remove ${q}`} className="rounded-full p-1 hover:bg-moss-soft" onClick={() => setQuotes(quotes.filter((x) => x !== q))}><X size={12} /></button></span>)}</div>
        <div className="flex flex-wrap gap-3"><Tabs value={period} onChange={setPeriod} options={PERIODS.map(([k]) => [k, k])} /><Tabs value={mode} onChange={setMode} options={[['index', 'Indexed (start = 100)'], ['actual', 'Actual rate']]} /></div>
      </div>
      {qs.length === 0 ? <Empty title="Add a currency to compare" text="Choose at least one currency above." /> : loading && !data ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : data.length < 2 ? <Empty title="Not enough history" text="Try a longer period." /> : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{qs.map((q, i) => st[q] && (
            <div key={q} className="card border-l-4 p-4" style={{ borderLeftColor: COLORS[i] }}>
              <div className="flex items-center justify-between"><Cur code={q} name /><Pct v={st[q].change} /></div>
              <p className="mt-2 font-display text-2xl font-bold num">{num(st[q].last)}</p>
              <p className="text-xs text-mute num">per 1 {base} · {period} high {num(st[q].high)} · low {num(st[q].low)}</p>
            </div>))}</div>
          <div className="card p-4"><div className="h-80"><ResponsiveContainer><LineChart data={chart}>
            <CartesianGrid stroke="#dde2d8" vertical={false} /><XAxis dataKey="date" tickFormatter={(d) => fmtDate(d).slice(0, -5)} fontSize={11} minTickGap={40} /><YAxis domain={['auto', 'auto']} fontSize={11} width={56} tickFormatter={(v) => num(v, 2)} />
            <Tooltip labelFormatter={fmtDate} formatter={(v, n) => [num(v), n]} /><Legend />
            {qs.map((q, i) => <Line key={q} dataKey={q} stroke={COLORS[i]} dot={false} strokeWidth={2} connectNulls isAnimationActive={false} />)}
          </LineChart></ResponsiveContainer></div></div>
          <p className="text-xs text-mute">Percentage change is the difference between the first and last published rate in the period. It describes the past and is not a prediction.</p>
        </>
      )}
      <Note />
    </Page>
  )
}
