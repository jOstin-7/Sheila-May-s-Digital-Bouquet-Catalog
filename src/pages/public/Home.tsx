import { Link } from 'react-router-dom'
import ProductCard from '../../components/ProductCard.tsx'
import { occasions, products } from '../../data/sample.ts'

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <p className="eyebrow">Flower &amp; gift shop · Los Baños</p>
            <h1>
              Flowers made fresh for <em>every occasion</em>
            </h1>
            <p className="lead">
              Ready-made bouquets and gift arrangements, put together by hand and waiting for you
              to pick one out. Call or message us to order.
            </p>
            <div className="hero-actions">
              <Link to="/catalog" className="btn">Browse the catalog</Link>
              <Link to="/contact" className="btn ghost">How to order</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-photo">Bouquet photo</div>
            <span className="hero-badge">Fresh<br />every<br />morning</span>
          </div>
        </div>
      </section>
      <section className="occasions" aria-labelledby="occ-title">
        <div className="wrap">
          <h2 id="occ-title">Shop by occasion</h2>
          <ul className="occ-list">
            {occasions.map((o) => (
              <li key={o.slug}><Link to={`/catalog?occasion=${o.slug}`}>{o.name}</Link></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2>Today's picks</h2>
          <div className="grid">
            {/* TODO: pick these at random based on the day; for now, the first four */}
            {products.slice(0, 4).map((p) => <ProductCard key={p.id} {...p} />)}
          </div>
        </div>
      </section>
    </>
  )
}
