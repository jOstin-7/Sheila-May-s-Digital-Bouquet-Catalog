import { Link } from 'react-router-dom'
import { occasions, products } from '../../data/sample.ts'

export default function Present() {
  const p = products[0]
  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr_auto] gap-4 bg-[#1d1519] p-6 text-white">
      <header className="flex items-end justify-between gap-4">
        <Link to="/admin" className="btn btn-ghost btn-light">Exit presentation</Link>
        <label className="field">Show<select className="max-w-[260px]"><option>All arrangements</option>{occasions.map((o) => <option key={o.slug}>{o.name}</option>)}</select></label>
      </header>
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div className="ph aspect-square max-h-[62vh]">Large photo</div>
        <div>
          <h1>{p.name}</h1>
          <p className="mb-[.5em] text-[1.6rem] font-bold text-[#f6c9dc]">₱{p.price.toLocaleString()}</p>
          <p>{p.flowers} flowers. {p.cats}.</p>
        </div>
      </div>
      <footer className="flex items-end justify-between gap-4">
        <button type="button" className="btn btn-ghost btn-light">Previous</button>
        <button type="button" className="btn">Next</button>
      </footer>
    </div>
  )
}
