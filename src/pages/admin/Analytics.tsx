import { products } from '../../data/sample.ts'

function Bars({ title, values }: { title: string; values: number[] }) {
  return (
    <section className="mb-5 border border-line bg-white p-5">
      <h2>{title}</h2>
      {products.map((p, i) => (
        <div className="my-2 grid grid-cols-[120px_1fr_32px] items-center gap-3 lg:grid-cols-[220px_1fr_40px]" key={p.id}>
          <span>{p.name}</span>
          <div className="h-2.5 bg-blush"><div className="h-2.5 bg-magenta" style={{ width: `${values[i]}%` }} /></div>
          <span>{values[i]}</span>
        </div>
      ))}
    </section>
  )
}

export default function Analytics() {
  return (
    <>
      <h1>Analytics</h1>
      <Bars title="Product views" values={[90, 72, 64, 40, 33, 18]} />
      <Bars title="Contact button clicks" values={[48, 40, 22, 9, 14, 6]} />
      <section className="mb-5 border border-line bg-white p-5">
        <h2>Seasonal trends</h2>
        <div className="ph mt-6 aspect-[21/9]">Chart placeholder: views by month</div>
      </section>
      <section className="mb-5 border border-line bg-white p-5">
        <h2>Needs promotion</h2>
        <p>Arrangements with few views appear here: Bridal bouquet set, Graduation gerbera bouquet.</p>
      </section>
    </>
  )
}
