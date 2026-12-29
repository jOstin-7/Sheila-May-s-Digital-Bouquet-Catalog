import type { Shop } from './api.ts'

// Shop details from the creative brief. Shown until staff save their own under Staff, Shop info.
export const SHOP_NAME = "Sheila May's Blossoms Flower & Gift Shop"
export const SHOP_ADDRESS = '10405 Lopez Avenue, Batong Malake, Los Baños, Laguna'
// The shop's pin on Google Maps: the link opens its listing, the coordinates place the map on the page.
export const SHOP_MAP_LINK = 'https://maps.app.goo.gl/jKbZGX6HUQHSFTTQ6'
export const SHOP_MAP_EMBED = 'https://www.google.com/maps?q=14.1720054,121.2433191&z=18&output=embed'
export const SHOP_FACEBOOK = 'facebook.com/FreshBlossomsLaguna'
export const SHOP_INSTAGRAM = 'instagram.com/sheilablossoms'
export const SHOP_INSTAGRAM_NAME = '@sheilablossoms'
export const SHOP_PHONES = ['0956 721 3550', '0917 300 5685']
export const SHOP_HOURS = '9:00 AM – 6:00 PM'
export const DELIVERY_HOURS = ['Morning: 10:00 am – 12:00 pm', 'Afternoon: 1:00 pm – 5:00 pm']
export const DELIVERY_NOTE = 'No exact delivery time is guaranteed.'
export const PAYMENT_METHODS = 'GCash, bank transfer (BPI and PSBank) and cash'
// Where the "Chat with the seller" button on an arrangement opens: the shop's Facebook page conversation.
export const SHOP_CHAT_URL = 'https://www.facebook.com/messages/t/272025582882016'
// When the Terms of Use and Privacy Policy were last changed. Update it whenever you edit either one.
export const LEGAL_UPDATED = 'December 29, 2026'
export const SHOP_TAGLINE = 'Bringing joy through beautiful handcrafted flowers since 1996.'

/** The shop's contact details: what staff saved, or the shop's own details. */
export function shopContact(shop: Shop) {
  const phones = shop.phone ? [shop.phone] : SHOP_PHONES
  return {
    address: shop.address || SHOP_ADDRESS,
    facebook: shop.messenger || SHOP_FACEBOOK,
    instagram: SHOP_INSTAGRAM,
    phones,
    phone: phones.join(' / '),
    hours: shop.hours || SHOP_HOURS,
    hasPhone: phones.length > 0,
  }
}

/** "0956 721 3550" -> "tel:09567213550" */
export const telUrl = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
