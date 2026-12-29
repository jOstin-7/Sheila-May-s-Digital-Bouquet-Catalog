import { Link } from 'react-router-dom'
import LegalPage, { type LegalSection } from '../../components/LegalPage.tsx'
import { linkUrl } from '../../lib/format.ts'
import { LEGAL_UPDATED, SHOP_NAME, shopContact } from '../../lib/shop-defaults.ts'
import { useSite } from '../../lib/site-context.ts'

// DRAFT: written from how the site actually works (see server/routes-public.js and server/auth.js)
// and from the Data Privacy Act of 2012 (Republic Act No. 10173). The shop should read it, and
// ideally have it checked by a lawyer, before the site goes live. Update it if the site starts
// collecting anything new, such as an inquiry form.
export default function Privacy() {
  const { shop } = useSite()
  const { address, facebook, phone, hasPhone } = shopContact(shop)
  const sections: LegalSection[] = [
    {
      id: 'who',
      title: 'Who we are',
      content: (
        <p>
          {SHOP_NAME}, {address}, runs this website and is responsible for the personal information it handles. We follow the Data
          Privacy Act of 2012 (Republic Act No. 10173) of the Philippines.
        </p>
      ),
    },
    {
      id: 'collect',
      title: 'What we collect',
      content: (
        <>
          <p><strong>If you are a customer browsing the catalog</strong>, there is no account to create and no form to fill in. We do not ask for your name, phone number, email or address on this website. We record only:</p>
          <ul>
            <li>which arrangement was viewed or clicked, what kind of action it was (a view, a click on a card, or a click on the contact button), and when. These are simple counts. They are not linked to your name, your device, your IP address or any account.</li>
          </ul>
          <p><strong>Technical information.</strong> The servers that run the website may keep standard technical logs, such as the IP address, browser type and pages requested. We and our hosting provider use them to keep the website working and secure. Your IP address may also be held briefly in the server's memory so that we can slow down automated or excessive requests.</p>
          <p><strong>If you are a member of staff</strong>, we keep your work email address, your role (admin or staff) and your password. The password is stored only in scrambled (hashed) form, never as plain text.</p>
          <p><strong>If you contact the shop</strong> by phone or Messenger to order, you decide what to tell us, such as your name, contact details, delivery address, date needed and card message. We use it only to handle your request. Messenger chats take place on Facebook's platform and are also covered by Meta's privacy policy.</p>
        </>
      ),
    },
    {
      id: 'cookies',
      title: 'Cookies',
      content: (
        <>
          <p>This website does not use advertising or tracking cookies, and this website itself gives customers browsing the catalog no cookie.</p>
          <p>When staff log in, the website sets one session cookie (<code>sm_session</code>) that keeps them logged in for up to 8 hours, or for 30 days if they choose “Remember me”. It is not readable by scripts on the page, and it is removed when they log out.</p>
          <p>The Contact page shows a map from Google Maps. When it loads, Google receives information such as your IP address and may set its own cookies, under Google’s privacy policy.</p>
        </>
      ),
    },
    {
      id: 'use',
      title: 'How we use information',
      content: (
        <ul>
          <li>to show the catalog and keep it working;</li>
          <li>to see which flowers and arrangements are most popular, which seasons are busiest and which items need more promotion, using the counts described above;</li>
          <li>to let staff log in and manage the catalog;</li>
          <li>to keep the website secure; and</li>
          <li>to handle the requests you send us by phone or Messenger.</li>
        </ul>
      ),
    },
    {
      id: 'sharing',
      title: 'Who we share it with',
      content: (
        <>
          <p>We do not sell or rent your information. We share it only:</p>
          <ul>
            <li>with the service providers that host and run the website for us, who may only use it for that purpose; and</li>
            <li>when the law or a government authority requires it.</li>
          </ul>
          <p>
            Our <a href={linkUrl(facebook)} target="_blank" rel="noopener noreferrer">Facebook page</a> is run by Meta. Information you give there is handled by Meta under its own policies.
          </p>
        </>
      ),
    },
    {
      id: 'security',
      title: 'How we protect it',
      content: (
        <p>
          Information is kept in a database on a cloud hosting service. Staff passwords are hashed, the staff area needs a login, and
          we limit how fast anyone can send requests to the website. No method is perfectly safe, but we take reasonable steps to
          protect what we hold.
        </p>
      ),
    },
    {
      id: 'keep',
      title: 'How long we keep it',
      content: (
        <ul>
          <li>Product view and click counts are kept for as long as they help the shop understand its sales.</li>
          <li>A staff account is kept until that person leaves the shop or an admin removes it.</li>
          <li>Details you give when you order are kept only as long as needed to handle your request.</li>
        </ul>
      ),
    },
    {
      id: 'rights',
      title: 'Your rights',
      content: (
        <>
          <p>Under the Data Privacy Act you have the right to:</p>
          <ul>
            <li>be told how your personal information is used;</li>
            <li>ask to see the personal information we hold about you;</li>
            <li>object to its use, or withdraw your consent;</li>
            <li>ask us to correct it if it is wrong;</li>
            <li>ask us to remove or block it when it is no longer needed or was not properly collected;</li>
            <li>receive a copy of your information in a usable format; and</li>
            <li>claim damages if you are harmed by misuse of your information.</li>
          </ul>
          <p>
            To use any of these rights, contact us using the details below. If you feel your concern was not resolved, you may complain to the
            National Privacy Commission at <a href="https://privacy.gov.ph" target="_blank" rel="noopener noreferrer">privacy.gov.ph</a>.
          </p>
        </>
      ),
    },
    {
      id: 'children',
      title: "Children",
      content: <p>This website is not meant for children, and we do not knowingly collect personal information from them.</p>,
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      content: (
        <p>
          We may update this policy, for example if the website starts to collect something new. The date at the top shows the latest
          change. See also our <Link to="/terms">Terms of Use</Link>.
        </p>
      ),
    },
    {
      id: 'contact',
      title: 'Contact us about privacy',
      content: (
        <ul>
          <li><strong>Address:</strong> {address}</li>
          <li><strong>Facebook and Messenger:</strong> <a href={linkUrl(facebook)} target="_blank" rel="noopener noreferrer" className="break-all">{facebook}</a></li>
          {hasPhone && <li><strong>Phone:</strong> {phone}</li>}
        </ul>
      ),
    },
  ]
  return (
    <LegalPage
      title={<>Privacy <em className="text-magenta italic">Policy</em></>}
      intro="What this website collects, why, and the choices you have."
      updated={LEGAL_UPDATED}
      summary="Customers can browse without giving us any personal details. We count which arrangements are viewed and clicked, but not who viewed them. Staff have accounts, and we never sell your information."
      sections={sections}
      other={{ to: '/terms', label: 'Read the Terms of Use' }}
    />
  )
}
