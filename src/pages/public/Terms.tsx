import { Link } from 'react-router-dom'
import LegalPage, { type LegalSection } from '../../components/LegalPage.tsx'
import { linkUrl } from '../../lib/format.ts'
import { LEGAL_UPDATED, SHOP_NAME, shopContact } from '../../lib/shop-defaults.ts'
import { useSite } from '../../lib/site-context.ts'

// DRAFT: written from the creative brief. The shop should read it and confirm the points marked
// "to be confirmed" (how substitutions are handled, for example) before the site goes live.
export default function Terms() {
  const { shop } = useSite()
  const { address, facebook, phone, hasPhone } = shopContact(shop)
  const sections: LegalSection[] = [
    {
      id: 'about',
      title: 'About this website',
      content: (
        <p>
          This website is the digital bouquet catalog of {SHOP_NAME} ("the shop", "we", "us"), located at {address}.
          By using it you agree to these Terms of Use. If you do not agree, please do not use the website.
        </p>
      ),
    },
    {
      id: 'purpose',
      title: 'What the website is for',
      content: (
        <>
          <p>The website is a catalog. It lets you:</p>
          <ul>
            <li>see our bouquets, arrangements and gift items, with photos, descriptions, sizes and prices;</li>
            <li>search and filter by occasion, price range, flower type and color;</li>
            <li>see whether an arrangement is marked available or out of stock; and</li>
            <li>find how to reach the shop.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'ordering',
      title: 'No online ordering or payment',
      content: (
        <>
          <p>
            This website has no shopping cart, no checkout, no online ordering and no online payment. To order, call or
            message the shop (see <Link to="/contact">How to order</Link>).
          </p>
          <ul>
            <li>A request is not an order until our staff have reviewed it and confirmed it with you.</li>
            <li>Payment is arranged directly between you and the shop, not through this website.</li>
            <li>Delivery tracking is not part of this website.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'information',
      title: 'Prices, availability and product information',
      content: (
        <>
          <ul>
            <li>Prices are in Philippine pesos. Prices, availability and product details may change without notice.</li>
            <li>The "available" and "out of stock" labels are a guide. Staff confirm the current situation when you contact the shop.</li>
            <li>Flowers are natural products. Photos show a design as it was made, and your arrangement may differ slightly in flowers, colors or wrapping depending on what is fresh and in stock. <em>(To be confirmed by the shop.)</em></li>
            <li>We try to keep the catalog accurate. If we find a mistake in a price or description, we may correct it and will confirm the correct details with you before your request is accepted.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'content',
      title: 'Photos and other content',
      content: (
        <p>
          The logo, photos, arrangement designs, descriptions and other content on this website belong to the shop or are used
          with permission. You may view the pages, and share links to them, for your own personal use. Please do not copy,
          republish or sell our photos or text, or use them for any business purpose, without our written permission.
        </p>
      ),
    },
    {
      id: 'use',
      title: 'Using the website properly',
      content: (
        <>
          <p>Please do not:</p>
          <ul>
            <li>try to break, overload or interfere with the website or its servers;</li>
            <li>try to get into the staff area or anyone else's account without permission;</li>
            <li>copy the catalog in bulk with automated tools; or</li>
            <li>use the website to do anything unlawful.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'staff',
      title: 'Staff area',
      content: (
        <p>
          The staff area is only for people the shop has given an account. Staff must keep their login details private and use the
          area only to manage the catalog. The shop may suspend or remove an account at any time.
        </p>
      ),
    },
    {
      id: 'links',
      title: 'Links to other websites',
      content: (
        <p>
          This website links to our Facebook page (<a href={linkUrl(facebook)} target="_blank" rel="noopener noreferrer" className="break-all">{facebook}</a>) and Messenger. Those
          services are run by Meta, not by us, and their own terms and privacy policies apply when you use them.
        </p>
      ),
    },
    {
      id: 'warranty',
      title: 'Availability of the website',
      content: (
        <p>
          We work to keep the website running, but we cannot promise it will always be available, free of errors or free of
          interruptions. We may change, pause or remove any part of it at any time. The website is provided "as is".
        </p>
      ),
    },
    {
      id: 'liability',
      title: 'Limit of our responsibility',
      content: (
        <p>
          As far as the law allows, the shop is not responsible for loss caused by using this website or relying on its content,
          including changes to prices or availability before a request is confirmed. Nothing in these terms takes away any right
          you have as a consumer under Philippine law.
        </p>
      ),
    },
    {
      id: 'privacy',
      title: 'Your privacy',
      content: (
        <p>
          How we handle information is explained in our <Link to="/privacy">Privacy Policy</Link>, which forms part of these terms.
        </p>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to these terms',
      content: (
        <p>
          We may update these terms from time to time. The date at the top of this page shows when they last changed. If you keep
          using the website after a change, you accept the updated terms.
        </p>
      ),
    },
    {
      id: 'law',
      title: 'Governing law',
      content: <p>These terms are governed by the laws of the Republic of the Philippines.</p>,
    },
    {
      id: 'contact',
      title: 'Contact us',
      content: (
        <>
          <p>Questions about these terms? Reach the shop:</p>
          <ul>
            <li><strong>Address:</strong> {address}</li>
            <li><strong>Facebook and Messenger:</strong> <a href={linkUrl(facebook)} target="_blank" rel="noopener noreferrer" className="break-all">{facebook}</a></li>
            {hasPhone && <li><strong>Phone:</strong> {phone}</li>}
          </ul>
        </>
      ),
    },
  ]
  return (
    <LegalPage
      title={<>Terms of <em className="text-magenta italic">Use</em></>}
      intro="The simple rules for using the Sheila May's Blossoms website."
      updated={LEGAL_UPDATED}
      summary="This is a catalog for browsing our flowers. You cannot order or pay on the website. Call or message the shop, and staff will confirm your request with you."
      sections={sections}
      other={{ to: '/privacy', label: 'Read the Privacy Policy' }}
    />
  )
}
