import { Link } from 'react-router-dom'
import ProductCard from '../../components/ProductCard.tsx'
import { products } from '../../data/sample.ts'

export default function ProductDetail() {
  const p = products[0]
  return (
    <div className="wrap section">
      <p><Link to="/catalog" className="back">Back to catalog</Link></p>
      <div className="detail">
        <div>
          <div className="ph tall">Main photo</div>
          <div className="thumbs"><div className="ph">Photo</div><div className="ph">Photo</div><div className="ph">Photo</div></div>
        </div>
        <div>
          <h1>{p.name}</h1>
          <p className="price big">₱{p.price.toLocaleString()}</p>
          <span className="tag">Available</span>
          <p>A hand-tied bouquet of soft pink roses wrapped in paper. Description placeholder.</p>
          <dl>
            <dt>Size</dt><dd>Medium</dd>
            <dt>Number of flowers</dt><dd>{p.flowers}</dd>
            <dt>Categories</dt><dd>{p.cats}</dd>
            <dt>Occasions</dt><dd>Anniversary, Valentine's Day</dd>
            <dt>Flower types</dt><dd>Roses</dd>
            <dt>Colors</dt><dd>Pink</dd>
          </dl>
          <Link to="/contact" className="btn">How to order</Link>
        </div>
      </div>
      <h2 className="gap">You may also like</h2>
      <div className="grid">{products.slice(1, 4).map((x) => <ProductCard key={x.id} {...x} />)}</div>
    </div>
  )
}
