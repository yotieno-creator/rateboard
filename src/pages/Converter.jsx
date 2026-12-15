import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpDown, X } from 'lucide-react'
import { getLatest } from '../api.js'
import { useAsync, useFx } from '../store.jsx'
import { CopyButton, CurrencySelect, ErrorBox, Loading, Note, Page, StarBtn } from '../components/ui.jsx'
import { money, num, parseAmount } from '../lib.js'

export default function Converter() {
  const [sp] = useSearchParams()
  const { byCode, isFavPair, togglePair } = useFx()
  const [from, setFrom] = useState(byCode[sp.get('from')] ? sp.get('from') : 'USD')
  const [to, setTo] = useState(byCode[sp.get('to')] ? sp.get('to') : 'KES')
  const [amount, setAmount] = useState(sp.get('amount') || '1000')
  useEffect(() => { document.title = `${from} to ${to} converter · Rateboard` }, [from, to])
  // One request per base currency (cached); the maths below is local.
  const { data, loading, error, reload } = useAsync(() => getLatest(from), [from])
  const rate = data?.rates?.[to]
  const amt = parseAmount(amount)
  const result = amt != null && rate ? amt * rate : null
  const text = result != null ? `${money(amt, from, byCode[from]?.symbol)} = ${money(result, to, byCode[to]?.symbol)}` : ''
  return (
    <Page title="Currency converter" sub="Pick two currencies and an amount. The result updates as you type, using rates fetched once per currency.">
      <div className="card p-5 sm:p-6">
        <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
          <CurrencySelect label="From" value={from} onChange={setFrom} />
          <button className="btn mx-auto" aria-label="Swap currencies" onClick={() => { setFrom(to); setTo(from) }}><ArrowUpDown size={16} className="md:rotate-90" /></button>
          <CurrencySelect label="To" value={to} onChange={setTo} />
        </div>
        <div className="mt-4 flex gap-2">
          <label className="block flex-1"><span className="mb-1 block text-xs font-medium text-mute">Amount</span>
            <input className="input num text-lg" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" aria-invalid={amount !== '' && amt == null} /></label>
          <button className="btn mt-5" onClick={() => setAmount('')}><X size={14} />Clear</button>
        </div>
        {amount !== '' && amt == null && <p className="mt-2 text-sm text-down">Enter a number, for example 1,250.50.</p>}
        <div className="mt-6 rounded-xl bg-moss-soft p-5">
          {loading && !data ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : rate == null ? (
            <p className="text-sm">No published rate from {from} to {to}. Try another currency.</p>
          ) : (
            <>
              <p className="text-sm text-mute num">{amt != null ? money(amt, from, byCode[from]?.symbol) : '—'} =</p>
              <p className="font-display text-4xl font-bold num sm:text-5xl">{result != null ? money(result, to, byCode[to]?.symbol) : '—'}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-mute num">
                <span>1 {from} = {num(rate)} {to}</span><span aria-hidden>·</span><span>1 {to} = {num(1 / rate)} {from}</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <CopyButton text={text} label="Copy result" /><CopyButton text={result != null ? String(+result.toFixed(6)) : ''} label="Copy number" />
                <StarBtn on={isFavPair(from, to)} onClick={() => togglePair(from, to)} label={isFavPair(from, to) ? 'Remove pair from favourites' : 'Save pair to favourites'} />
                <Link className="btn" to={`/history?base=${from}&quote=${to}`}>View history</Link>
              </div>
            </>
          )}
        </div>
      </div>
      <Note date={data?.date} />
    </Page>
  )
}
