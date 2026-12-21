import { Link } from 'react-router-dom'
import { categories, colors, flowerTypes, occasions } from '../../data/sample.ts'

function Checks({ title, items }: { title: string; items: string[] }) {
  return (
    <fieldset className="checks">
      <legend>{title}</legend>
      {items.map((i) => <label key={i}><input type="checkbox" /> {i}</label>)}
    </fieldset>
  )
}

export default function ProductForm({ editing }: { editing: boolean }) {
  return (
    <>
      <h1>{editing ? 'Edit product' : 'Add product'}</h1>
      <form className="form">
        <label className="f">Name<input type="text" /></label>
        <label className="f">Description<textarea rows={4} /></label>
        <label className="f">Photos<input type="file" accept="image/*" multiple /></label>
        <label className="f">Size<select><option>Small</option><option>Medium</option><option>Large</option></select></label>
        <label className="f">Price in pesos<input type="number" min="0" /></label>
        <label className="f">Number of flowers<input type="number" min="1" /></label>
        <Checks title="Categories" items={categories} />
        <Checks title="Occasions" items={occasions.map((o) => o.name)} />
        <Checks title="Flower types" items={flowerTypes} />
        <Checks title="Colors" items={colors} />
        <label className="check"><input type="checkbox" defaultChecked /> Available</label>
        <div className="toolbar">
          <button type="button" className="btn">Save product</button>
          <Link to="/admin/products" className="btn ghost">Cancel</Link>
          {editing && <button type="button" className="btn danger">Delete product</button>}
        </div>
      </form>
    </>
  )
}
