import { Link } from 'react-router-dom'
import Leaf from '../../components/Leaf.tsx'
import { InstagramIcon } from '../../components/SocialIcons.tsx'
import { linkUrl } from '../../lib/format.ts'
import { DELIVERY_HOURS, DELIVERY_NOTE, PAYMENT_METHODS, SHOP_INSTAGRAM_NAME, SHOP_MAP_EMBED, SHOP_MAP_LINK, shopContact, telUrl } from '../../lib/shop-defaults.ts'
import { useSite } from '../../lib/site-context.ts'

// Same type styles as the home page: serif headings over sans-serif text.
const heading = 'mb-4 font-serif text-[length:clamp(1.9rem,3.6vw,2.8rem)] leading-[1.1] font-normal tracking-[-.01em] text-ink'
const body = 'max-w-none text-justify hyphens-auto text-stone'

// There is no cart, order form or online payment on this site: orders are finalized by message.
const steps = [
  { title: 'Browse the catalog', text: 'Filter by occasion, price range, flower type or color, and note the name of the arrangement you like.' },
  { title: 'Message us your chosen bouquet', text: 'Message us to finalize your order by sending the bouquet you chose, along with the date you need it and your delivery details.' },
  { title: 'Settle full payment', text: `Settle full payment to confirm your order. We accept ${PAYMENT_METHODS}. Payment is made directly with the shop, not on this website.` },
]

export default function Contact() {
  const { shop } = useSite()
  // The shop's own details. Anything staff save later takes over.
  const { address, facebook: messenger, instagram, phones, hours } = shopContact(shop)
  const external = 'break-all text-magenta underline'
  const details = [
    { label: 'Address', value: <>{address}</> },
    { label: 'Phone', value: <>{phones.map((p, i) => <span key={p}>{i > 0 && ' / '}<a href={telUrl(p)} className="text-magenta underline">{p}</a></span>)}</> },
    { label: 'Store hours', value: <>{hours}</> },
    { label: 'Delivery hours', value: <>{DELIVERY_HOURS.join('\n')}{'\n'}{DELIVERY_NOTE}</> },
    { label: 'Modes of payment', value: <>{PAYMENT_METHODS.charAt(0).toUpperCase() + PAYMENT_METHODS.slice(1)}</> },
    { label: 'Facebook and Messenger', value: <a href={linkUrl(messenger)} target="_blank" rel="noopener noreferrer" className={external}>{messenger}</a> },
    { label: 'Instagram', value: <a href={linkUrl(instagram)} target="_blank" rel="noopener noreferrer" className={`${external} inline-flex items-center gap-1.5`}><InstagramIcon size={16} />{SHOP_INSTAGRAM_NAME}</a> },
  ]
  return (
    <>
      <section className="relative overflow-hidden bg-blush py-12 text-center">
        <Leaf className="-left-4 -top-1 size-16 rotate-[20deg] text-magenta/15" />
        <Leaf className="-right-4 -top-1 size-16 -rotate-[200deg] text-magenta/15" />
        <div className="wrap relative">
          <p className="mx-auto mb-[18px] text-[.8rem] font-bold tracking-[.14em] text-leaf uppercase">Flower &amp; gift shop · Los Baños</p>
          <h1 className="mb-[.45em] font-serif text-[length:clamp(2.2rem,4.6vw,3.6rem)] leading-[1.05] font-normal tracking-[-.01em] text-ink">
            Contact and <em className="text-magenta italic">how to order</em>
          </h1>
          <p className={`${body} mx-auto mb-0 max-w-[62ch] [text-align-last:center]`}>
            Orders are made directly with the shop. Choose a design, then get in touch by phone or Messenger. No account is needed.
          </p>
        </div>
      </section>
      <section className="py-14" aria-labelledby="steps-title">
        <div className="wrap">
          <h2 id="steps-title" className={heading}>How to order</h2>
          <ol className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-t-3xl rounded-b-xl border border-magenta/30 bg-white p-6">
                <span className="mb-3 grid size-10 place-items-center rounded-full bg-blush font-serif text-[1.2rem] text-magenta" aria-hidden="true">{i + 1}</span>
                <h3 className="font-serif text-[1.3rem] font-normal text-magenta">{s.title}</h3>
                <p className={`${body} m-0`}>{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 mb-0"><Link to="/catalog" className="btn btn-leaf rounded-full px-[1.7em] py-[.8em]">Browse the catalog</Link></p>
        </div>
      </section>
      <section className="bg-leaf-tint py-14" aria-labelledby="reach-title">
        <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <h2 id="reach-title" className={heading}>Reach the shop</h2>
            <dl className="m-0 grid gap-3">
              {details.map((d) => (
                <div key={d.label} className="rounded-2xl border border-leaf/30 bg-white px-5 py-3">
                  <dt className="font-bold text-leaf">{d.label}</dt>
                  <dd className="m-0 whitespace-pre-line text-stone">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col gap-3">
            <iframe
              title={`Map showing the shop at ${address}`}
              src={SHOP_MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="min-h-[320px] w-full flex-1 rounded-2xl border border-leaf/30 bg-white"
            />
            <a href={SHOP_MAP_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-leaf self-start rounded-full px-[1.7em] py-[.8em]">Open in Google Maps</a>
          </div>
        </div>
      </section>
    </>
  )
}
