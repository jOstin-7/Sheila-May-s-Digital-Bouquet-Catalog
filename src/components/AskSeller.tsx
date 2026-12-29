import { useRef, useState } from 'react'
import { trackEvent } from '../lib/api.ts'
import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/format.ts'
import { SHOP_CHAT_URL } from '../lib/shop-defaults.ts'

/** The chat button, and a ready-made message about this arrangement to copy into the chat. */
export default function AskSeller({ id, name, price }: { id: number; name: string; price: string }) {
  const box = useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = useState('')

  // The address of this page, so the shop can see which arrangement is meant.
  const message =
    price === 'Sold'
      ? `Hello! I saw "${name}" on your website, but it is marked as sold. Can you make one like it, and how much would it be?\n${window.location.href}`
      : `Hello! I'm interested in "${name}" (${formatPrice(price)}). Is it available, and how can I order it?\n${window.location.href}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Copied. Paste it in the chat.')
    } catch {
      // Some browsers block copying, for example on a plain http address.
      box.current?.select()
      setStatus(document.execCommand('copy') ? 'Copied. Paste it in the chat.' : 'Select the message and copy it.')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <a href={SHOP_CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn" onClick={() => trackEvent(id, 'contact_click')}>
          Chat with the seller
        </a>
      </div>
      <div className="mt-4 rounded-xl border border-magenta/30 bg-blush p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="ask-message" className="font-bold">Sample message</label>
          <button type="button" onClick={copy} className="cursor-pointer rounded-full border border-magenta bg-white px-4 py-1 text-[.85rem] font-bold text-magenta hover:bg-magenta hover:text-white">
            Copy
          </button>
        </div>
        <textarea id="ask-message" ref={box} readOnly rows={4} value={message} className="resize-none text-[.9rem]" onFocus={(e) => e.target.select()} />
        <p role="status" className="m-0 min-h-5 text-[.85rem] text-stone">{status}</p>
      </div>
      {/* Outlined, not solid, so "Chat with the seller" stays the main button */}
      <Link to="/contact" className="btn btn-ghost mt-4">How to order</Link>
    </div>
  )
}
