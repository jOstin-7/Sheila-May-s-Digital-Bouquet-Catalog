import { linkUrl } from '../../lib/format.ts'
import { useSite } from '../../lib/site-context.ts'

export default function Contact() {
  const { shop } = useSite()
  return (
    <div className="wrap py-10">
      <h1>Contact and how to order</h1>
      <p>Pick an arrangement from the catalog, then call or message us with the name, your date and your delivery details.</p>
      <dl className="my-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1.5 [&_dt]:font-bold">
        {shop.phone && <><dt>Phone</dt><dd>{shop.phone}</dd></>}
        {shop.messenger && (
          <>
            <dt>Messenger</dt>
            <dd><a href={linkUrl(shop.messenger)} target="_blank" rel="noreferrer" className="text-magenta">{shop.messenger}</a></dd>
          </>
        )}
        {shop.address && <><dt>Address</dt><dd>{shop.address}</dd></>}
        {shop.hours && <><dt>Store hours</dt><dd className="whitespace-pre-line">{shop.hours}</dd></>}
      </dl>
      <div className="ph mt-6 aspect-[21/9]">Map placeholder</div>
    </div>
  )
}
