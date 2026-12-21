import { shop } from '../../data/sample.ts'

export default function Contact() {
  return (
    <div className="wrap py-10">
      <h1>Contact and how to order</h1>
      <p>Pick an arrangement from the catalog, then call or message us with the name, your date and your delivery details.</p>
      <dl className="my-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1.5 [&_dt]:font-bold">
        <dt>Phone</dt><dd>{shop.phone}</dd>
        <dt>Messenger</dt><dd>{shop.messenger}</dd>
        <dt>Address</dt><dd>{shop.address}</dd>
        <dt>Store hours</dt><dd>{shop.hours}</dd>
      </dl>
      <div className="ph mt-6 aspect-[21/9]">Map placeholder</div>
    </div>
  )
}
