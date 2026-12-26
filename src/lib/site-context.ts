import { createContext, useContext } from 'react'
import type { Options, Shop } from './api.ts'

export const emptyOptions: Options = { categories: [], occasions: [], flowerTypes: [], colors: [], flowerCounts: [], priceRanges: [] }
export const emptyShop: Shop = { description: '', phone: '', messenger: '', address: '', hours: '' }

export type Site = { options: Options; shop: Shop; loaded: boolean; error: string | null; reload: () => void }

export const SiteContext = createContext<Site>({ options: emptyOptions, shop: emptyShop, loaded: false, error: null, reload: () => {} })

/** Filter options (occasions, colors, ...) and the shop details, loaded once for the whole site. */
export const useSite = () => useContext(SiteContext)
