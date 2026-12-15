import { useState } from 'react'
import { X } from 'lucide-react'
import { getLatest } from '../api.js'
import { useAsync, useFx, useLS } from '../store.jsx'
import { CopyButton, Cur, CurrencySelect, Empty, ErrorBox, Loading, Note, Page } from '../components/ui.jsx'
import { money, num, parseAmount } from '../lib.js'

export default function MultiCalc() {
  const { byCode } = useFx()
  const [amount, setAmount] = useState('1000')
  const [base, setBase] = useState('USD')
  const [targets, setTargets] = useLS('rateboard.targets', ['EUR', 'GBP', 'KES', 'JPY', 'CAD', 'AUD'])
  const { data, loading, error, reload } = useAsync(() => getLatest(base), [base])
  const amt = parseAmount(amount)
  const rows = targets.filter((t) => t !== base).map((t) => ({ code: t, rate: data?.rates?.[t] }))
  const summary = rows.filter((r) => r.rate && amt != null).map((r) => `${money(amt * r.rate, r.code, byCode[r.code]?.symbol)}`).join('\n')
  return (
    <Page title="Multi-currency calculator" sub="Convert one amount into several currencies at once.">
      <div className="card space-y-4 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <label className="block"><span className="mb-1 block text-xs font-medium text-mute">Amount</span><input className="input num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={amount !== '' && amt == null} /></label>
          <CurrencySelect label="From" value={base} onChange={setBase} />
          <CurrencySelect label="Add target currency" value="" onChange={(c) => setTargets((t) => [...new Set([...t, c])])} exclude={[base, ...targets]} />
        </div>
        <div className="flex flex-wrap gap-2">{targets.map((t) => <span key={t} className="inline-flex items-center gap-2 rounded-full border border-line py-1 pl-3 pr-1 text-sm"><Cur code={t} /><button aria-label={`Remove ${t}`} className="rounded-full p-1 hover:bg-moss-soft" onClick={() => setTargets(targets.filter((x) => x !== t))}><X size={12} /></button></span>)}</div>
      </div>
      {amount !== '' && amt == null ? <p className="text-sm text-down">Enter a valid number to see results.</p> : loading && !data ? <Loading /> : error ? <ErrorBox error={error} onRetry={reload} /> : rows.length === 0 ? <Empty title="No target currencies" text="Add one above to see the converted amount." /> : (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between p-4"><h2 className="font-bold num">{amt != null && money(amt, base, byCode[base]?.symbol)} equals</h2><CopyButton text={summary} label="Copy all" /></div>
          <table className="w-full text-sm"><tbody>{rows.map((r) => (
            <tr key={r.code} className="border-t border-line"><td className="px-4 py-3"><Cur code={r.code} name /></td>
              <td className="num px-4 py-3 text-right font-semibold">{r.rate && amt != null ? money(amt * r.rate, r.code, byCode[r.code]?.symbol) : r.rate ? '—' : 'No rate'}</td>
              <td className="num hidden px-4 py-3 text-right text-xs text-mute sm:table-cell">1 {base} = {num(r.rate)}</td></tr>))}</tbody></table>
        </div>
      )}
      <Note date={data?.date} />
    </Page>
  )
}
