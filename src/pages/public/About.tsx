import { useSite } from '../../lib/site-context.ts'

export default function About() {
  const { shop } = useSite()
  return (
    <div className="wrap py-10">
      <h1>About Sheila May's Blossoms</h1>
      {shop.description && <p className="whitespace-pre-line">{shop.description}</p>}
      <p>A flower and gift shop in Batong Malake, Los Baños, serving birthdays, weddings, funerals and special events.</p>
      <h2>What we make</h2>
      <p>Ready-made bouquets, made-to-order designs and event arrangements.</p>
      <div className="ph mt-6 aspect-[21/9]">Shop photo</div>
    </div>
  )
}
