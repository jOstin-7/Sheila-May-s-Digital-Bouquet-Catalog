export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** ?a=1&a=2 or ?a=1,2 or nothing -> ['1','2'] */
export function list(value) {
  if (value == null || value === '') return []
  const arr = Array.isArray(value) ? value : [value]
  return arr.flatMap((v) => String(v).split(',')).map((v) => v.trim()).filter(Boolean)
}

export function intId(value, label = 'id') {
  const n = Number(value)
  if (!Number.isInteger(n) || n <= 0 || n > 2147483647) throw new HttpError(400, `Invalid ${label}.`)
  return n
}

export function idList(value, label) {
  if (value == null) return []
  if (!Array.isArray(value)) throw new HttpError(400, `${label} must be a list.`)
  return [...new Set(value.map((v) => intId(v, label)))]
}

const PRICE_NUMBER = /^\d+(\.\d{1,2})?$/

/** Accepts 1450, "1,450", "₱1450.50" or "sold". Returns the text stored in the Price column. */
export function parsePrice(value) {
  const text = String(value ?? '').replace(/[₱,\s]/g, '')
  if (/^sold$/i.test(text)) return 'Sold'
  if (PRICE_NUMBER.test(text) && text.length <= 20) return text
  throw new HttpError(400, 'Price must be a number like 1450, or the word Sold.')
}

/** The optional discounted price. Empty, or a Sold arrangement, means no discount. */
function parseDiscount(value, price) {
  const text = String(value ?? '').replace(/[₱,\s]/g, '')
  if (!text || price === 'Sold') return null
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(text) || Number(text) <= 0 || Number(text) >= Number(price)) {
    throw new HttpError(400, 'Discounted price must be a number above 0 and lower than the price.')
  }
  return text
}

export function parseProductBody(body) {
  if (!body || typeof body !== 'object') throw new HttpError(400, 'Missing product details.')
  const name = String(body.name ?? '').trim()
  if (!name || name.length > 150) throw new HttpError(400, 'Name is required (up to 150 characters).')
  const description = String(body.description ?? '').trim()
  if (description.length > 5000) throw new HttpError(400, 'Description is too long.')
  let flowers = null
  if (body.flowers !== null && body.flowers !== undefined && body.flowers !== '') {
    flowers = Number(body.flowers)
    if (!Number.isInteger(flowers) || flowers <= 0 || flowers > 100000) {
      throw new HttpError(400, 'Number of flowers must be a whole number above 0.')
    }
  }
  const price = parsePrice(body.price)
  return {
    name,
    description: description || null,
    price,
    discountPrice: parseDiscount(body.discountPrice, price),
    flowers,
    categoryIds: idList(body.categoryIds, 'category'),
    occasionIds: idList(body.occasionIds, 'occasion'),
    flowerIds: idList(body.flowerIds, 'flower type'),
    colorIds: idList(body.colorIds, 'color'),
  }
}

/** Tiny in-memory rate limiter. Good enough for one server process. */
export function rateLimit({ windowMs, max, key = (req) => req.ip, message = 'Too many requests. Please try again later.' }) {
  const hits = new Map()
  setInterval(() => {
    const now = Date.now()
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k)
  }, windowMs).unref()
  return (req, _res, next) => {
    const k = key(req)
    const now = Date.now()
    let entry = hits.get(k)
    if (!entry || entry.reset <= now) {
      entry = { count: 0, reset: now + windowMs }
      hits.set(k, entry)
    }
    entry.count += 1
    if (entry.count > max) return next(new HttpError(429, message))
    next()
  }
}
