import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'
import { ArrowUpDown } from 'lucide-react'
import { getSeries, getRateOn, daysAgo, iso } from '../api.js'
import { useAsync, useFx } from '../store.jsx'
import { CurrencySelect, Empty, ErrorBox, Loading, Note, Page, Pct, Tabs, PERIODS } from '../components/ui.jsx'
import { num, stats, fmtDate, pct } from '../lib.js'

export default function History() {
  const [sp] = useSearchParams()
  const { byCode } = useFx()
  const [base, setBase] = useState(byCode[sp.get('base')] ? sp.get('base') : 'EUR')
  const [quote, setQuote] = useState(byCode[sp.get('quote')] ? sp.get('quote') : 'USD')
  const [period, setPeriod] = useState('6M')
  const [from, setFrom] = useState(daysAgo(90))
  const [to, setTo] = useState(iso(new Date()))
  const [day, setDay] = useState(daysAgo(7))
  const custom = period === 'Custom'
  const f = custom ? from : daysAgo(PERIODS.find(([k]) => k === period)[1])
  const t = custom ? to : iso(new Date())
  const span = (new Date(t) - new Date(f)) / 864e5
  const bad = !f || !t || f >= t
  const { data, loading, error, reload } = useAsync(async () => (bad ? [] : getSeries(base, [quote], f, t, span > 400 ? 'week' : undefined)), [base, quote, f, t, bad])
  const one = useAsync(() => (day ? getRateOn(base, quote, day) : Promise.resolve(null)), [base, quote, day])
  const st = data && stats(data, quote)
  const rows = (data || []).map((r, i, a) => ({ ...r, chg: i ? (r[quote] / a[i - 1][quote] - 1) * 100 : null })).reverse()
  return (
    <Page title="Historical rates" sub="Pick a pair and a period, or enter your own dates. Ranges over about 13 months are shown as weekly points.">
      <div className="card space-y-4 p-4">
        <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
          <CurrencySelect label="Base" value={base} onChange={setBase} /><button className="btn mx-auto" aria-label="Swap" onClick={() => { setBase(quote); setQuote(base) }}><ArrowUpDown size={16} className="md:rotate-90" /></button><CurrencySelect label="Quote" value={quote} onChange={setQuote} />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <Tabs value={period} onChange={setPeriod} options={[...PERIODS.map(([k]) => [k, k]), ['Custom', 'Custom range']]} />
          {custom && <><label className="text-xs text-mute">From<input type="date" className="input mt-1" max={to} value={from} onChange={(e) => setFrom(e.target.value)} /></label><label className="text-xs text-mute">To<input type="date" className="input mt-1" max={iso(new Date())} value={to} onChange={(e) => setTo(e.target.value)} /></label></>}
        </div>
        {custom && bad && <p className="text-sm text-down">Choose a start date that is earlier than the end date.</p>}
      </div>
      {base === quote ? <Empty title="Choose two different currencies" /> : loading && !data ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : !st || data.length < 2 ? <Empty title="No history for this selection" text="The pair may not have been published in this period. Try a longer range or other currencies." /> : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[['Latest', num(st.last)], ['Change', <Pct v={st.change} />], ['High', num(st.high)], ['Low', num(st.low)], ['Average', num(st.avg)]].map(([l, v]) => <div key={l} className="card p-3"><p className="text-xs text-mute">{l}</p><p className="font-display text-xl font-bold num">{v}</p></div>)}
          </div>
          <div className="card p-4"><p className="mb-2 text-sm font-semibold">{base}/{quote}: 1 {base} in {quote}</p><div className="h-80"><ResponsiveContainer><AreaChart data={data}>
            <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1f6f5b" stopOpacity={0.25} /><stop offset="100%" stopColor="#1f6f5b" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#dde2d8" vertical={false} /><XAxis dataKey="date" tickFormatter={(d) => fmtDate(d).slice(0, -5)} fontSize={11} minTickGap={40} /><YAxis domain={['auto', 'auto']} fontSize={11} width={56} tickFormatter={(v) => num(v, 3)} />
            <Tooltip labelFormatter={fmtDate} formatter={(v) => [num(v), `${base}/${quote}`]} /><Area dataKey={quote} stroke="#1f6f5b" strokeWidth={2} fill="url(#g)" isAnimationActive={false} />
          </AreaChart></ResponsiveContainer></div>
          <p className="mt-2 text-xs text-mute">From {fmtDate(data[0].date)} to {fmtDate(data.at(-1).date)}. Changes describe past published rates, not future movement.</p></div>
          <div className="card overflow-hidden"><h2 className="p-4 font-bold">Rate table</h2><div className="max-h-96 overflow-auto"><table className="w-full text-sm"><thead className="sticky top-0 bg-paper text-left text-xs text-mute"><tr><th className="px-4 py-2">Date</th><th className="px-4 py-2 text-right">Rate</th><th className="px-4 py-2 text-right">Change vs previous</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.date} className="border-t border-line"><td className="px-4 py-2">{fmtDate(r.date)}</td><td className="num px-4 py-2 text-right">{num(r[quote])}</td><td className="px-4 py-2 text-right"><Pct v={r.chg} /></td></tr>)}</tbody></table></div></div>
        </>
      )}
      <div className="card p-4">
        <h2 className="font-bold">Rate on a specific date</h2>
        <div className="mt-2 flex flex-wrap items-center gap-3"><input type="date" className="input w-auto" max={iso(new Date())} value={day} onChange={(e) => setDay(e.target.value)} />
          <span className="num text-sm">{one.loading ? 'Looking up…' : one.error ? <span className="text-down">{one.error.message}</span> : one.data ? <>On {fmtDate(one.data.date)}: 1 {base} = <b>{num(one.data.rate)}</b> {quote}{one.data.date !== day && ' (nearest published date)'}</> : 'Pick a date.'}</span></div>
      </div>
      <Note />
    </Page>
  )
}
