import { Link } from 'react-router-dom'
import { occasions, products } from '../../data/sample.ts'

export default function Present() {
  const p = products[0]
  return (
    <div className="present">
      <header>
        <Link to="/admin" className="btn ghost light">Exit presentation</Link>
        <label className="f light">Show<select><option>All arrangements</option>{occasions.map((o) => <option key={o.slug}>{o.name}</option>)}</select></label>
      </header>
      <div className="stage">
        <div className="ph huge">Large photo</div>
        <div>
          <h1>{p.name}</h1>
          <p className="price big">₱{p.price.toLocaleString()}</p>
          <p>{p.flowers} flowers. {p.cats}.</p>
        </div>
      </div>
      <footer>
        <button type="button" className="btn ghost light">Previous</button>
        <button type="button" className="btn">Next</button>
      </footer>
    </div>
  )
}
