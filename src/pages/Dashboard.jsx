import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer, CartesianGrid } from 'recharts'
import { getLatest, getSeries, daysAgo } from '../api.js'
import { useAsync, useFx } from '../store.jsx'
import { Cur, CurrencySelect, ErrorBox, Loading, Page, Pct, Spark, Note } from '../components/ui.jsx'
import { cross, money, num, parseAmount, stats, fmtDate } from '../lib.js'

const POP = ['EUR', 'GBP', 'KES', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'NGN', 'ZAR']
const MAJOR = [['EUR', 'USD'], ['GBP', 'USD'], ['USD', 'JPY'], ['USD', 'KES'], ['USD', 'CHF'], ['USD', 'NGN']]

export default function Dashboard() {
  const { byCode } = useFx()
  const [amount, setAmount] = useState('100')
  const [to, setTo] = useState('KES')
  const { data, loading, error, reload } = useAsync(async () => {
    const [latest, series] = await Promise.all([getLatest('USD'), getSeries('USD', POP, daysAgo(35))])
    return { latest, series: series.map((r) => ({ ...r, USD: 1 })) }
  }, [])
  if (loading && !data) return <Loading />
  if (error) return <ErrorBox error={error} onRetry={reload} />
  const { latest, series } = data
  const rate = latest.rates[to]
  const amt = parseAmount(amount)
  const movers = POP.map((c) => ({ code: c, ...stats(series, c), rate: latest.rates[c] })).filter((m) => m.change != null).sort((a, b) => b.change - a.change)
  return (
    <Page title="Foreign exchange at a glance" sub={`Daily reference rates against the US dollar, published ${fmtDate(latest.date)}.`}>
      <section className="grid gap-4 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-3">
          <p className="text-sm text-mute">Quick convert from US dollar</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block"><span className="mb-1 block text-xs font-medium text-mute">Amount (USD)</span><input className="input num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
            <CurrencySelect label="To" value={to} onChange={setTo} exclude={['USD']} />
          </div>
          <p className="mt-6 font-display text-4xl font-bold num sm:text-5xl">{amt == null || !rate ? '—' : money(amt * rate, to, byCode[to]?.symbol)}</p>
          <p className="mt-1 text-sm text-mute num">{rate ? `1 USD = ${num(rate)} ${to}` : `No USD rate published for ${to}`}</p>
          <Link to={`/converter?from=USD&to=${to}&amount=${amt ?? ''}`} className="btn btn-primary mt-4">Open full converter</Link>
        </div>
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold">What these numbers mean</h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">An exchange rate says how much of one currency buys one unit of another. Percentage changes here compare today’s published rate with the one about a month ago. They describe what already happened and are not forecasts or trading signals.</p>
          <p className="mt-3 text-sm leading-relaxed text-mute">A rising USD/KES figure means the dollar bought more shillings, so the shilling was weaker against the dollar over that period.</p>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Major pairs, last 30 days</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MAJOR.map(([a, b]) => {
            const s = series.map((r) => ({ date: r.date, v: cross(r, a, b) })).filter((r) => r.v != null)
            const st = stats(s, 'v')
            return (
              <Link key={a + b} to={`/history?base=${a}&quote=${b}`} className="card block p-4 hover:border-moss">
                <div className="flex items-center justify-between"><span className="font-semibold">{a}/{b}</span><Pct v={st?.change} /></div>
                <p className="mt-1 font-display text-2xl font-bold num">{st ? num(st.last) : '—'}</p>
                {s.length > 1 && <Spark data={s} k="v" up={(st?.change ?? 0) >= 0} />}
              </Link>
            )
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="card overflow-hidden lg:col-span-3">
          <h2 className="p-4 text-lg font-bold">Popular currencies against USD</h2>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-paper text-left text-xs text-mute"><tr><th className="px-4 py-2">Currency</th><th className="px-4 py-2 text-right">1 USD =</th><th className="px-4 py-2 text-right">30-day change</th></tr></thead>
            <tbody>{POP.map((c) => { const m = movers.find((x) => x.code === c); return (
              <tr key={c} className="border-t border-line"><td className="px-4 py-2.5"><Cur code={c} name /></td><td className="num px-4 py-2.5 text-right">{num(latest.rates[c])}</td><td className="px-4 py-2.5 text-right"><Pct v={m?.change} /></td></tr>) })}</tbody>
          </table></div>
        </div>
        <div className="card p-4 lg:col-span-2">
          <h2 className="text-lg font-bold">Biggest movers vs USD</h2>
          <p className="mb-2 text-xs text-mute">Change in each currency’s value per US dollar over about a month.</p>
          <div className="h-72"><ResponsiveContainer><BarChart data={movers} layout="vertical" margin={{ left: 8 }}>
            <CartesianGrid horizontal={false} stroke="#dde2d8" /><XAxis type="number" tickFormatter={(v) => v + '%'} fontSize={11} /><YAxis type="category" dataKey="code" width={40} fontSize={12} />
            <Tooltip formatter={(v) => v.toFixed(2) + '%'} /><Bar dataKey="change" isAnimationActive={false}>{movers.map((m) => <Cell key={m.code} fill={m.change >= 0 ? '#17803d' : '#b42318'} />)}</Bar>
          </BarChart></ResponsiveContainer></div>
          <p className="text-xs text-mute">Positive: USD bought more of that currency than a month ago.</p>
        </div>
      </section>
      <Note date={latest.date} />
    </Page>
  )
}
