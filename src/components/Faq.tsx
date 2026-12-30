import { useState } from 'react'
import { useSite } from '../lib/site-context.ts'
import { PAYMENT_METHODS, shopContact } from '../lib/shop-defaults.ts'
import Leaf from './Leaf.tsx'

// Small fixed petals scattered around the leaf sprig above the heading.
const petals = [
  'left-0 top-5 size-2.5 -rotate-12 bg-magenta/30',
  'left-7 top-0 size-3.5 rotate-45 bg-[#E88DB0]',
  'left-14 top-8 size-2 rotate-90 bg-[#F6C9DC]',
  'right-14 top-1 size-2.5 rotate-12 bg-[#F6C9DC]',
  'right-7 top-7 size-3.5 -rotate-45 bg-[#E88DB0]',
  'right-0 top-2 size-2 rotate-180 bg-magenta/30',
]

export default function Faq() {
  // The shop's own details, so a change to the hours or phone numbers shows here too.
  const { shop } = useSite()
  const { address, hours, phones } = shopContact(shop)
  const faqs = [
    { q: 'How do I order an arrangement?', a: 'Choose a design from the catalog, then message us the bouquet you picked to finalize your order. Settle full payment to confirm it.' },
    { q: 'Do I need an account, or can I order on this website?', a: 'No account is needed to browse. The website has no cart or checkout, so orders and payments are arranged directly with the shop.' },
    { q: 'Which payment methods do you accept?', a: `We accept ${PAYMENT_METHODS}. Payment is made directly with the shop, and full payment confirms your order.` },
    { q: 'Do you make custom, made-to-order designs?', a: 'Yes. Set your budget and we design around it, or tell us how many stems you want and we send a quotation.' },
    { q: 'How far ahead should I order?', a: 'Same-day orders depend on flower availability. Please allow 5 to 7 days to make sure your preferred flowers will be available.' },
    { q: 'Which occasions do you make arrangements for?', a: 'Birthdays, anniversaries, graduations, Valentine’s Day, Mother’s Day, weddings, funerals, inaugurations and ribbon cuttings.' },
    { q: 'Can I search by price, flower type or color?', a: 'Yes. Use the filters in the catalog to narrow by occasion, price range, flower type or color.' },
    { q: 'How do I know if an arrangement is available?', a: 'Each arrangement is marked as available or out of stock. Please confirm with the shop when you order.' },
    { q: 'Do you deliver, or can I pick up my order?', a: 'Both. Delivery is in the morning (10:00 am – 12:00 pm) or afternoon (1:00 pm – 5:00 pm), with no exact time guaranteed. You can also pick up at the shop during store hours.' },
    { q: 'Where is the shop, and when is it open?', a: `${address}. Store hours are ${hours}. Call or message us at ${phones.join(' or ')}.` },
  ]
  // Questions that are currently open. More than one can be open at a time.
  const [open, setOpen] = useState<string[]>([])
  const toggle = (q: string) => setOpen((list) => (list.includes(q) ? list.filter((x) => x !== q) : [...list, q]))
  return (
    <section className="pt-2 pb-16" aria-labelledby="faq-title">
      <div className="wrap-wide">
        <div className="mb-8 text-center">
          <div className="relative mx-auto mb-2 h-12 w-56" aria-hidden="true">
            {petals.map((c) => (
              <span key={c} className={`absolute rounded-[0_100%_0_100%] ${c}`} />
            ))}
            {/* Two leaves opening outwards from the middle */}
            <Leaf className="left-1/2 top-2 -ml-9 size-9 -scale-x-100 text-leaf/70" />
            <Leaf className="left-1/2 top-2 size-9 text-leaf/70" />
          </div>
          <h2 id="faq-title" className="mb-1 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink">Frequently asked questions</h2>
          <p className="mx-auto my-0 text-center text-stone">Quick answers before you call or message us.</p>
        </div>
        {/* Two rows of five on wide screens; fewer across on smaller ones. On the wide layout each card sits in a fixed-height
            slot and an open answer grows down into the 105px space between the rows, so opening a question never pushes the
            bottom row down. An answer taller than that gap floats over the top of the cards below it (the open slot is raised). */}
        <div className="grid grid-cols-1 items-start gap-3 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-5 min-[1100px]:gap-y-[105px]">
          {faqs.map((f, i) => {
            const isOpen = open.includes(f.q)
            return (
              <div key={f.q} className={`min-[1100px]:h-[6.5rem] ${isOpen ? 'relative z-10' : ''}`}>
              <div className={`rounded-t-3xl rounded-b-xl border bg-white transition-[border-color,box-shadow] duration-300 hover:border-magenta hover:shadow-[0_12px_24px_rgba(138,22,72,.14)] ${isOpen ? 'border-magenta' : 'border-magenta/30'}`}>
                <button type="button" onClick={() => toggle(f.q)} aria-expanded={isOpen} aria-controls={`faq-answer-${i}`} className="w-full flex cursor-pointer flex-col items-center justify-between gap-2 rounded-t-3xl rounded-b-xl px-3 py-3 text-center font-serif text-[.98rem] min-[560px]:min-h-24 leading-snug text-ink hover:text-magenta">
                  <span className="my-auto">{f.q}</span>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full bg-blush font-sans text-[1.05rem] leading-none text-magenta transition-[rotate] duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-45' : ''}`} aria-hidden="true">+</span>
                </button>
                {/* Growing the grid row from 0fr to 1fr slides the answer open in every modern browser */}
                <div id={`faq-answer-${i}`} className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-in-out motion-reduce:transition-none ${isOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <p className="mx-3 mb-0 border-t border-line py-2.5 text-center text-[.85rem] text-stone">{f.a}</p>
                  </div>
                </div>
              </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
