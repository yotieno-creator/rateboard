import { useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { getLatest } from '../api.js'
import { useAsync, useFx } from '../store.jsx'
import { Cur, CurrencySelect, Empty, ErrorBox, Loading, Note, Page } from '../components/ui.jsx'
import { num } from '../lib.js'

export default function Favourites() {
  const { favCur, toggleCur, favPairs, togglePair, isFavPair } = useFx()
  const [vs, setVs] = useState('USD')
  const [a, setA] = useState('USD')
  const [b, setB] = useState('KES')
  const bases = [...new Set([...favPairs.map((p) => p[0]), vs])]
  const { data, loading, error, reload } = useAsync(async () => Object.fromEntries((await Promise.all(bases.map(getLatest))).map((r) => [r.base, r])), [bases.join()])
  return (
    <Page title="Favourites" sub="Saved currencies and pairs are stored in this browser and stay after you refresh.">
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <CurrencySelect label="Pair: from" value={a} onChange={setA} /><CurrencySelect label="Pair: to" value={b} onChange={setB} />
        <button className="btn btn-primary" disabled={a === b || isFavPair(a, b)} onClick={() => togglePair(a, b)}>{isFavPair(a, b) ? 'Already saved' : 'Save pair'}</button>
        <div className="w-full sm:ml-auto sm:w-64"><CurrencySelect label="Save a single currency" value="" onChange={(c) => !favCur.includes(c) && toggleCur(c)} exclude={favCur} /></div>
      </div>
      {error ? <ErrorBox error={error} onRetry={reload} /> : loading && !data ? <Loading /> : (
        <>
          <section><h2 className="mb-3 text-xl font-bold">Saved pairs</h2>
            {favPairs.length === 0 ? <Empty title="No saved pairs yet" text="Save a pair above, or tap the star on the Converter or Live rates pages." /> : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{favPairs.map(([x, y]) => { const r = data?.[x]?.rates?.[y]; return (
                <div key={x + y} className="card p-4"><div className="flex items-center justify-between"><span className="font-semibold">{x}/{y}</span><button aria-label={`Remove ${x}/${y}`} className="rounded p-1 hover:bg-moss-soft" onClick={() => togglePair(x, y)}><X size={14} /></button></div>
                  <p className="mt-1 font-display text-2xl font-bold num">{num(r)}</p><p className="text-xs text-mute num">1 {x} in {y}{r ? ` · 1 ${y} = ${num(1 / r)} ${x}` : ' · no rate published'}</p>
                  <div className="mt-3 flex gap-2"><Link className="btn flex-1" to={`/converter?from=${x}&to=${y}`}>Convert</Link><Link className="btn flex-1" to={`/history?base=${x}&quote=${y}`}>History</Link></div></div>) })}</div>)}
          </section>
          <section><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Saved currencies</h2><div className="w-56"><CurrencySelect label="Show value of 1 unit in" value={vs} onChange={setVs} /></div></div>
            {favCur.length === 0 ? <Empty title="No saved currencies" text="Star a currency in the Currency directory." /> : (
              <div className="card overflow-hidden"><table className="w-full text-sm"><tbody>{favCur.map((c) => { const r = data?.[vs]?.rates; const v = c === vs ? 1 : r?.[c] ? 1 / r[c] : null; return (
                <tr key={c} className="border-t border-line first:border-t-0"><td className="px-4 py-3"><Cur code={c} name /></td><td className="num px-4 py-3 text-right">1 {c} = {num(v)} {vs}</td>
                  <td className="w-10 px-2"><button aria-label={`Remove ${c}`} className="rounded p-1 hover:bg-moss-soft" onClick={() => toggleCur(c)}><X size={14} /></button></td></tr>) })}</tbody></table></div>)}
          </section>
        </>
      )}
      <Note date={data?.[vs]?.date} />
    </Page>
  )
}
