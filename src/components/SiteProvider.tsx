import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, type Options, type Shop } from '../lib/api.ts'
import { emptyOptions, emptyShop, SiteContext } from '../lib/site-context.ts'

export default function SiteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ options: emptyOptions, shop: emptyShop, loaded: false })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    Promise.all([api.get<Options>('/options'), api.get<Shop>('/shop')])
      .then(([options, shop]) => !cancelled && setState({ options, shop, loaded: true }))
      .catch(() => !cancelled && setState((s) => ({ ...s, loaded: true })))
    return () => {
      cancelled = true
    }
  }, [version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const value = useMemo(() => ({ ...state, reload }), [state, reload])
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
