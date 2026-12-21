import { Link } from 'react-router-dom'
import ProductCard from '../../components/ProductCard.tsx'
import { products } from '../../data/sample.ts'

export default function ProductDetail() {
  const p = products[0]
  return (
    <div className="wrap py-10">
      <p><Link to="/catalog" className="text-magenta">Back to catalog</Link></p>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className="ph aspect-square">Main photo</div>
          <div className="mt-2.5 grid grid-cols-3 gap-2.5">
            <div className="ph aspect-square">Photo</div>
            <div className="ph aspect-square">Photo</div>
            <div className="ph aspect-square">Photo</div>
          </div>
        </div>
        <div>
          <h1>{p.name}</h1>
          <p className="mb-[.5em] text-[1.6rem] font-bold text-magenta">₱{p.price.toLocaleString()}</p>
          <span className="inline-block rounded-xs bg-leaf-tint px-2 py-0.5 text-[.8rem] text-leaf">Available</span>
          <p>A hand-tied bouquet of soft pink roses wrapped in paper. Description placeholder.</p>
          <dl className="my-5 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-1.5 [&_dt]:font-bold">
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
      <h2 className="mt-12">You may also like</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-7">{products.slice(1, 4).map((x) => <ProductCard key={x.id} {...x} />)}</div>
    </div>
  )
}
