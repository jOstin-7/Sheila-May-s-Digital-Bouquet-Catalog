import { products } from '../../data/sample.ts'

function Bars({ title, values }: { title: string; values: number[] }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {products.map((p, i) => (
        <div className="barrow" key={p.id}>
          <span>{p.name}</span>
          <div className="track"><div className="bar" style={{ width: `${values[i]}%` }} /></div>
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
      <section className="panel">
        <h2>Seasonal trends</h2>
        <div className="ph wide">Chart placeholder: views by month</div>
      </section>
      <section className="panel">
        <h2>Needs promotion</h2>
        <p>Arrangements with few views appear here: Bridal bouquet set, Graduation gerbera bouquet.</p>
      </section>
    </>
  )
}
