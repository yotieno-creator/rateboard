import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Search, Star, Copy, Check, AlertTriangle, Loader2, Inbox, Info } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts'
import { useFx } from '../store.jsx'
import { matches, cx, pct, fmtDate } from '../lib.js'

export function Flag({ cc, className = 'h-4 w-6' }) {
  const [bad, setBad] = useState(false)
  if (!cc || bad) return <span className={cx(className, 'inline-block shrink-0 rounded-sm bg-line')} aria-hidden />
  return <img src={`https://flagcdn.com/w40/${cc}.png`} alt="" loading="lazy" onError={() => setBad(true)} className={cx(className, 'shrink-0 rounded-sm object-cover shadow-[0_0_0_1px_rgba(0,0,0,.1)]')} />
}
export function Cur({ code, name = false }) {
  const c = useFx().byCode[code]
  return <span className="inline-flex items-center gap-2"><Flag cc={c?.cc} /><span className="font-semibold">{code}</span>{name && <span className="text-mute">{c?.name}</span>}</span>
}
export function Page({ title, sub, actions, children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-bold">{title}</h1>{sub && <p className="mt-1 max-w-2xl text-sm text-mute">{sub}</p>}</div>
        {actions}
      </div>
      {children}
    </div>
  )
}
export const Loading = ({ text = 'Loading rates…' }) => <div className="card flex items-center justify-center gap-2 p-10 text-sm text-mute" role="status"><Loader2 className="animate-spin" size={18} />{text}</div>
export const ErrorBox = ({ error, onRetry }) => (
  <div className="card flex flex-wrap items-center gap-3 border-down/40 bg-red-50 p-4 text-sm" role="alert">
    <AlertTriangle size={18} className="text-down" /><span className="flex-1">{error?.message || 'Something went wrong.'}</span>
    {onRetry && <button className="btn" onClick={onRetry}>Try again</button>}
  </div>
)
export const Empty = ({ title, text, children }) => (
  <div className="card flex flex-col items-center gap-2 p-10 text-center"><Inbox className="text-mute" /><p className="font-semibold">{title}</p>{text && <p className="max-w-md text-sm text-mute">{text}</p>}{children}</div>
)
export const Note = ({ date, source = true }) => (
  <p className="flex items-start gap-2 text-xs text-mute"><Info size={14} className="mt-0.5 shrink-0" />
    <span>{date && <>Rates published {fmtDate(date)}. </>}{source && <>Source: <a className="underline" href="https://frankfurter.dev" target="_blank" rel="noreferrer">Frankfurter</a>, blended from central banks and official sources. </>}These are daily reference rates, not live trading prices, and can differ from bank, card or cash-exchange rates.</span></p>
)
export const Pct = ({ v }) => <span className={cx('num font-medium', v > 0 && 'text-up', v < 0 && 'text-down', !v && 'text-mute')}>{pct(v)}</span>
export function CopyButton({ text, label = 'Copy' }) {
  const [ok, setOk] = useState(false)
  return <button type="button" className="btn" onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* blocked */ } }}>{ok ? <Check size={14} /> : <Copy size={14} />}{ok ? 'Copied' : label}</button>
}
export function StarBtn({ on, onClick, label }) {
  return <button type="button" onClick={onClick} aria-pressed={on} aria-label={label} title={label} className="rounded p-1 hover:bg-moss-soft"><Star size={18} className={on ? 'fill-saffron text-saffron' : 'text-mute'} /></button>
}
export function Spark({ data, k, up }) {
  return <div className="h-10 w-full"><ResponsiveContainer><LineChart data={data}><YAxis hide domain={['dataMin', 'dataMax']} /><Line dataKey={k} dot={false} strokeWidth={2} stroke={up ? '#17803d' : '#b42318'} isAnimationActive={false} /></LineChart></ResponsiveContainer></div>
}
export function Tabs({ value, onChange, options }) {
  return <div className="inline-flex rounded-lg border border-line bg-white p-0.5" role="tablist">{options.map(([k, l]) => <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)} className={cx('rounded-md px-3 py-1.5 text-sm font-medium', value === k ? 'bg-moss text-white' : 'text-mute hover:text-ink')}>{l}</button>)}</div>
}
export const PERIODS = [['1M', 30], ['3M', 91], ['6M', 182], ['1Y', 365]]

export function CurrencySelect({ value, onChange, label, exclude = [] }) {
  const { currencies, byCode } = useFx()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const down = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const key = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key) }
  }, [open])
  const list = (currencies || []).filter((c) => !exclude.includes(c.code) && matches(c, q))
  const pick = (c) => { onChange(c.code); setOpen(false); setQ('') }
  const cur = byCode[value]
  return (
    <div className="relative" ref={ref}>
      {label && <span className="mb-1 block text-xs font-medium text-mute">{label}</span>}
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} className="input flex items-center gap-2 text-left">
        {value ? <><Flag cc={cur?.cc} /><span className="font-semibold">{value}</span><span className="truncate text-mute">{cur?.name}</span></> : <span className="text-mute">Choose currency</span>}
        <ChevronDown size={16} className="ml-auto shrink-0 text-mute" />
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-full min-w-64 rounded-xl border border-line bg-white shadow-lg">
          <div className="relative border-b border-line p-2"><Search size={14} className="absolute left-4 top-4 text-mute" />
            <input autoFocus className="input pl-8" placeholder="Search name, code or country" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && list[0] && pick(list[0])} /></div>
          <ul role="listbox" className="max-h-64 overflow-auto p-1">
            {list.length === 0 && <li className="p-3 text-sm text-mute">No currency matches “{q}”.</li>}
            {list.map((c) => (
              <li key={c.code}><button type="button" role="option" aria-selected={c.code === value} onClick={() => pick(c)} className={cx('flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-moss-soft', c.code === value && 'bg-moss-soft')}>
                <Flag cc={c.cc} /><span className="w-10 font-semibold">{c.code}</span><span className="truncate text-mute">{c.name}</span></button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
