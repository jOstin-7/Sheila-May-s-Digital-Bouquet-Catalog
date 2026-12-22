import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, errorMessage, type Options, type Shop } from '../lib/api.ts'
import { emptyOptions, emptyShop, SiteContext } from '../lib/site-context.ts'

export default function SiteProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ options: Options; shop: Shop; loaded: boolean; error: string | null }>({
    options: emptyOptions,
    shop: emptyShop,
    loaded: false,
    error: null,
  })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    // Loaded separately, so a problem with the shop details never empties the filter lists.
    const optionsLoad = api.get<Options>('/options').then(
      (options) => !cancelled && setState((s) => ({ ...s, options, error: null })),
      (err) => !cancelled && setState((s) => ({ ...s, error: errorMessage(err) })),
    )
    const shopLoad = api.get<Shop>('/shop').then(
      (shop) => !cancelled && setState((s) => ({ ...s, shop })),
      () => {},
    )
    Promise.all([optionsLoad, shopLoad]).then(() => !cancelled && setState((s) => ({ ...s, loaded: true })))
    return () => {
      cancelled = true
    }
  }, [version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const value = useMemo(() => ({ ...state, reload }), [state, reload])
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}
