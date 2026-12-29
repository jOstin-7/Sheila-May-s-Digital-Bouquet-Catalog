import { useEffect, useRef, useState } from 'react'

// ---------- Types shared with the server ----------

export type Product = {
  id: number
  name: string
  /** Text from the database: a number like "1450", or "Sold". Use formatPrice() to show it. */
  price: string
  flowers: number | null
  image: string | null
  categories: string[]
  available?: boolean
  markedAvailable?: boolean
  salePrice?: string | null
  missingFlowers?: string[]
}
export type Picture = { id: number; src: string; isPrimary: boolean }
export type ProductDetail = Omit<Product, 'image'> & {
  description: string | null
  pictures: Picture[]
  occasions: string[]
  flowerTypes: string[]
  colors: string[]
  related: Product[]
}
export type AdminProduct = {
  discountPrice: string
  id: number
  name: string
  description: string
  price: string
  flowers: number | null
  categoryIds: number[]
  occasionIds: number[]
  flowerIds: number[]
  colorIds: number[]
  pictures: Picture[]
}
export type Option = {
  /** Only on flower types. */
  available?: boolean
  id: number
  name: string
  uses: number
  /** Photo addresses, only on flower types. Empty when no photo has been uploaded. */
  images?: string[]
}
export type FlowerCountGroup = { id: number; name: string; min: number; max: number | null }
export type Options = {
  categories: Option[]
  occasions: Option[]
  flowerTypes: Option[]
  colors: Option[]
  flowerCounts: FlowerCountGroup[]
  priceRanges: { id: string; label: string }[]
}
export type Announcement = { message: string }
export type Shop = { description: string; phone: string; messenger: string; address: string; hours: string }
export type StaffUser = { id: number; email: string; role: 'admin' | 'staff' }
export type Account = StaffUser & { isYou: boolean }
export type Dashboard = {
  arrangements: number
  viewsThisWeek: number
  contactClicksThisWeek: number
  mostViewed: { id: number; name: string; views: number }[]
}
export type CountRow = { id: number; name: string; count: number }
export type AnalyticsData = {
  views: CountRow[]
  cardClicks: CountRow[]
  contactClicks: CountRow[]
  byMonth: { label: string; views: number }[]
  needsPromotion: CountRow[]
}

export type SeasonalRow = {
  id: number
  name: string
  message: string
  theme: import('./seasonal-themes.ts').ThemeKey
  occasionId: number
  occasion: string
  startsOn: string
  endsOn: string
  status: 'Scheduled' | 'Running' | 'Ended'
}
export type SeasonalSection = Omit<SeasonalRow, 'status'> & { products: Product[] }

// ---------- Requests ----------

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method, credentials: 'same-origin' }
  if (body instanceof FormData) {
    init.body = body
  } else if (body !== undefined) {
    init.headers = { 'Content-Type': 'application/json' }
    init.body = JSON.stringify(body)
  }
  let res: Response
  try {
    res = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check your connection and try again.')
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Something went wrong.')
  return data as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body ?? {}),
  del: <T>(path: string) => request<T>('DELETE', path),
}

export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong.')

/** Loads a path from the API. Pass null to wait. reload() fetches again without clearing what is on screen. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: string | null; loading: boolean }>({
    data: null,
    error: null,
    loading: path !== null,
  })
  const [version, setVersion] = useState(0)
  const lastPath = useRef(path)

  useEffect(() => {
    if (path === null) return
    let cancelled = false
    const changed = lastPath.current !== path
    lastPath.current = path
    setState((s) => ({ data: changed ? null : s.data, error: null, loading: true }))
    api
      .get<T>(path)
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((err) => !cancelled && setState({ data: null, error: errorMessage(err), loading: false }))
    return () => {
      cancelled = true
    }
  }, [path, version])

  return { ...state, reload: () => setVersion((v) => v + 1) }
}

// When each event was last sent, so a double-click is counted once.
const recentEvents = new Map<string, number>()

/**
 * Counts a page view or click. Fire and forget: a failure here must never get in the visitor's way.
 * While developing, a request the server refuses is reported in the browser console instead of vanishing.
 */
export function trackEvent(arrangementId: number, type: 'view' | 'card_click' | 'contact_click') {
  const key = `${type}:${arrangementId}`
  const now = Date.now()
  if (now - (recentEvents.get(key) ?? 0) < 1500) return
  recentEvents.set(key, now)
  fetch('/api/analytics', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ arrangementId, type }),
    keepalive: true,
  })
    .then((res) => {
      if (!res.ok && import.meta.env.DEV) console.warn(`Analytics: "${type}" for arrangement ${arrangementId} was not saved (HTTP ${res.status}).`)
    })
    .catch(() => {})
}
