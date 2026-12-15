export const cx = (...a) => a.filter(Boolean).join(' ')
export const num = (n, max) =>
  n == null || Number.isNaN(n) ? '—' : new Intl.NumberFormat('en-US', { maximumFractionDigits: max ?? (Math.abs(n) >= 1000 ? 2 : Math.abs(n) >= 1 ? 4 : 6) }).format(n)
export function money(n, code, symbol) {
  if (n == null || Number.isNaN(n)) return '—'
  const small = n !== 0 && Math.abs(n) < 1
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol', ...(small && { maximumFractionDigits: 6, minimumFractionDigits: 2 }) }).format(n)
  } catch { return `${symbol || ''} ${num(n)} ${code}`.trim() }
}
export const parseAmount = (s) => { const n = parseFloat(String(s).replace(/,/g, '')); return Number.isFinite(n) ? n : null }
export const pct = (v) => (v == null || !Number.isFinite(v) ? '—' : `${v > 0 ? '+' : ''}${v.toFixed(2)}%`)
export const fmtDate = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
export const matches = (c, q) => { const s = q.trim().toLowerCase(); return !s || [c.code, c.name, c.country].some((x) => x?.toLowerCase().includes(s)) }
export const cross = (row, a, b) => (row[a] != null && row[b] != null ? row[b] / row[a] : null)
export function stats(rows, k) {
  const v = rows.map((r) => r[k]).filter((x) => x != null)
  if (!v.length) return null
  return { first: v[0], last: v.at(-1), change: (v.at(-1) / v[0] - 1) * 100, high: Math.max(...v), low: Math.min(...v), avg: v.reduce((a, b) => a + b, 0) / v.length, n: v.length }
}
const CC = { EUR: 'eu', ANG: 'cw', XCG: 'cw', XAF: null, XOF: null, XPF: null, XCD: null, XDR: null }
const regions = new Intl.DisplayNames(['en'], { type: 'region' })
export function countryOf(c) {
  if (c.type !== 'currency') return {}
  const cc = c.code in CC ? CC[c.code] : c.code.slice(0, 2).toLowerCase()
  if (!cc) return {}
  try { const n = regions.of(cc.toUpperCase()); return n && n !== cc.toUpperCase() && !/unknown/i.test(n) ? { cc, country: n } : {} } catch { return {} }
}
