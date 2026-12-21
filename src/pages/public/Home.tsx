import { Link } from 'react-router-dom'
import ProductCard from '../../components/ProductCard.tsx'
import { occasions, products } from '../../data/sample.ts'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <h1>Flowers for every occasion in Los Baños</h1>
            <p>Browse our ready-made bouquets and arrangements, then call or message us to order.</p>
            <Link to="/catalog" className="btn">Browse the catalog</Link>
          </div>
          <div>
            <h2>Shop by occasion</h2>
            <ul className="occ-list">
              {occasions.map((o) => (
                <li key={o.slug}><Link to={`/catalog?occasion=${o.slug}`}>{o.name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Popular arrangements</h2>
          <div className="grid">
            {products.slice(0, 4).map((p) => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      </section>
    </>
  )
}
