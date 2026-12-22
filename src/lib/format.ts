/** "1450" -> "₱1,450", "Sold" -> "Sold". */
export function formatPrice(price: string) {
  if (price === 'Sold') return 'Sold'
  return `₱${Number(price).toLocaleString('en-PH', { minimumFractionDigits: price.includes('.') ? 2 : 0 })}`
}

/** Makes "facebook.com/page" a safe, working link. */
export function linkUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value.replace(/^\/+/, '')}`
}
