import { shop } from '../../data/sample.ts'

export default function Contact() {
  return (
    <div className="wrap section">
      <h1>Contact and how to order</h1>
      <p>Pick an arrangement from the catalog, then call or message us with the name, your date and your delivery details.</p>
      <dl className="contact">
        <dt>Phone</dt><dd>{shop.phone}</dd>
        <dt>Messenger</dt><dd>{shop.messenger}</dd>
        <dt>Address</dt><dd>{shop.address}</dd>
        <dt>Store hours</dt><dd>{shop.hours}</dd>
      </dl>
      <div className="ph wide">Map placeholder</div>
    </div>
  )
}
