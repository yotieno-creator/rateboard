import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { getCurrencies } from './api.js'
import { countryOf } from './lib.js'

const Ctx = createContext(null)
export const useFx = () => useContext(Ctx)
export function useLS(k, init) {
  const [v, set] = useState(() => { try { return JSON.parse(localStorage.getItem(k)) ?? init } catch { return init } })
  useEffect(() => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }, [k, v])
  return [v, set]
}

export function FxProvider({ children }) {
  const [list, setList] = useState(null)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)
  const [favCur, setFavCur] = useLS('rateboard.currencies', ['USD', 'EUR', 'GBP', 'KES'])
  const [favPairs, setFavPairs] = useLS('rateboard.pairs', [['USD', 'KES'], ['EUR', 'USD'], ['GBP', 'USD']])

  useEffect(() => {
    let ok = true
    setError(null)
    getCurrencies().then((d) => ok && setList(d.map((c) => ({ code: c.iso_code, name: c.name, symbol: c.symbol, type: c.type, ...countryOf({ code: c.iso_code, type: c.type }) }))))
      .catch((e) => ok && setError(e))
    return () => { ok = false }
  }, [tick])

  const byCode = useMemo(() => Object.fromEntries((list || []).map((c) => [c.code, c])), [list])
  const toggleCur = useCallback((c) => setFavCur((f) => (f.includes(c) ? f.filter((x) => x !== c) : [...f, c])), [setFavCur])
  const isFavPair = (a, b) => favPairs.some(([x, y]) => x === a && y === b)
  const togglePair = (a, b) => setFavPairs((f) => (f.some(([x, y]) => x === a && y === b) ? f.filter(([x, y]) => !(x === a && y === b)) : [...f, [a, b]]))
  const value = { currencies: list, byCode, error, reload: () => setTick((t) => t + 1), favCur, toggleCur, favPairs, isFavPair, togglePair }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useAsync(fn, deps) {
  const [s, set] = useState({ loading: true })
  const [n, setN] = useState(0)
  useEffect(() => {
    let ok = true
    set((x) => ({ ...x, loading: true, error: null }))
    fn().then((data) => ok && set({ data, loading: false })).catch((error) => ok && set({ error, loading: false }))
    return () => { ok = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n])
  return { ...s, reload: () => setN((x) => x + 1) }
}
