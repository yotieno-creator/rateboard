// Frankfurter v2 (https://frankfurter.dev) – no API key. Responses are cached in memory and
// sessionStorage: latest rates for 1 hour, dated/historic requests indefinitely.
const BASE = 'https://api.frankfurter.dev/v2'
const TTL = 60 * 60 * 1000
const mem = new Map()
const inflight = new Map()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const readSS = (k) => { try { return JSON.parse(sessionStorage.getItem(k)) } catch { return null } }
const writeSS = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch { /* quota */ } }
export const iso = (d) => d.toISOString().slice(0, 10)
export const daysAgo = (n) => iso(new Date(Date.now() - n * 864e5))

export async function api(path, params = {}, { historic = false } = {}) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString()
  const url = `${BASE}${path}${qs ? '?' + qs : ''}`
  const key = 'fx:' + url
  const hit = mem.get(key) ?? readSS(key)
  if (hit && (historic || Date.now() - hit.t < TTL)) { mem.set(key, hit); return hit.d }
  if (inflight.has(key)) return inflight.get(key)
  const p = (async () => {
    let err = new Error('The rate service did not respond.')
    for (let i = 0; i < 3; i++) {
      try {
        const r = await fetch(url)
        if (r.status === 429 || r.status === 503) {
          err = new Error('The rate service is busy. Please try again in a moment.')
          await sleep(Math.min(+r.headers.get('Retry-After') || 2 * (i + 1), 8) * 1000)
          continue
        }
        if (!r.ok) {
          let m = ''
          try { m = (await r.json()).message } catch { /* no body */ }
          throw new Error(m || `Request failed (${r.status})`)
        }
        const d = await r.json()
        const e = { t: Date.now(), d }
        mem.set(key, e); writeSS(key, e)
        return d
      } catch (e) {
        if (e.name !== 'TypeError') throw e
        err = new Error('Network error. Check your connection and try again.')
        await sleep(800 * (i + 1))
      }
    }
    throw err
  })().finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
}

export const getCurrencies = () => api('/currencies')

// All latest rates for one base. Conversions are then computed locally.
export async function getLatest(base) {
  const rows = await api('/rates', { base })
  if (!rows.length) throw new Error(`No rates are published for ${base}.`)
  return { base, date: rows.reduce((m, r) => (r.date > m ? r.date : m), ''), rates: Object.fromEntries(rows.map((r) => [r.quote, r.rate])) }
}

// Time series pivoted to [{date, EUR: 0.92, GBP: 0.79}, ...]
export async function getSeries(base, quotes, from, to = iso(new Date()), group) {
  const rows = await api('/rates', { base, quotes: quotes.join(','), from, to, group }, { historic: to < iso(new Date()) })
  const m = new Map()
  for (const r of rows) {
    if (!m.has(r.date)) m.set(r.date, { date: r.date })
    m.get(r.date)[r.quote] = r.rate
  }
  return [...m.values()].sort((a, b) => (a.date < b.date ? -1 : 1))
}
export const getRateOn = (base, quote, date) => api(`/rate/${base}/${quote}`, { date }, { historic: true })
