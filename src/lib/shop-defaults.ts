import type { Shop } from './api.ts'

// Shop details from the creative brief. Shown until staff save their own under Staff, Shop info.
export const SHOP_NAME = "Sheila May's Blossoms Flower & Gift Shop"
export const SHOP_ADDRESS = '10405 Lopez Avenue, Batong Malake, Los Baños, Laguna'
export const SHOP_FACEBOOK = 'facebook.com/FreshBlossomsLaguna'
// Where the "Chat with the seller" button on an arrangement opens: the shop's Facebook page conversation.
export const SHOP_CHAT_URL = 'https://www.facebook.com/messages/t/272025582882016'
// When the Terms of Use and Privacy Policy were last changed. Update it whenever you edit either one.
export const LEGAL_UPDATED = 'December 23, 2026'
export const SHOP_TAGLINE = 'Bringing joy through beautiful handcrafted flowers since 1996.'

/** The shop's contact details: what staff saved, or the brief's details, or a "to be confirmed" note. */
export function shopContact(shop: Shop) {
  return {
    address: shop.address || SHOP_ADDRESS,
    facebook: shop.messenger || SHOP_FACEBOOK,
    phone: shop.phone || 'Number to be confirmed',
    hours: shop.hours || 'Store hours to be confirmed',
    hasPhone: Boolean(shop.phone),
  }
}
