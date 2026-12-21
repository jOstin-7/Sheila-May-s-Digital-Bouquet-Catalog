import { Link } from 'react-router-dom'
import { categories, colors, flowerTypes, occasions } from '../../data/sample.ts'

function Checks({ title, items }: { title: string; items: string[] }) {
  return (
    <fieldset className="flex flex-wrap gap-x-[18px] gap-y-2 border border-line bg-white p-3 [&_label]:flex [&_label]:items-center [&_label]:gap-1.5">
      <legend className="px-1.5 font-bold">{title}</legend>
      {items.map((i) => <label key={i}><input type="checkbox" /> {i}</label>)}
    </fieldset>
  )
}

export default function ProductForm({ editing }: { editing: boolean }) {
  return (
    <>
      <h1>{editing ? 'Edit product' : 'Add product'}</h1>
      <form className="grid max-w-[720px] gap-[18px]">
        <label className="field">Name<input type="text" /></label>
        <label className="field">Description<textarea rows={4} /></label>
        <label className="field">Photos<input type="file" accept="image/*" multiple /></label>
        <label className="field">Size<select><option>Small</option><option>Medium</option><option>Large</option></select></label>
        <label className="field">Price in pesos<input type="number" min="0" /></label>
        <label className="field">Number of flowers<input type="number" min="1" /></label>
        <Checks title="Categories" items={categories} />
        <Checks title="Occasions" items={occasions.map((o) => o.name)} />
        <Checks title="Flower types" items={flowerTypes} />
        <Checks title="Colors" items={colors} />
        <label className="flex items-center gap-2 font-bold"><input type="checkbox" defaultChecked /> Available</label>
        <div className="my-4 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-leaf">Save product</button>
          <Link to="/admin/products" className="btn btn-ghost">Cancel</Link>
          {editing && <button type="button" className="btn btn-danger">Delete product</button>}
        </div>
      </form>
    </>
  )
}
