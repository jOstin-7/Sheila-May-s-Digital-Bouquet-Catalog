import { shop } from '../../data/sample.ts'

export default function ShopInfo() {
  return (
    <>
      <h1>Shop info</h1>
      <form className="form">
        <label className="f">Shop description<textarea rows={4} defaultValue="Shop story placeholder." /></label>
        <label className="f">Phone<input type="text" defaultValue={shop.phone} /></label>
        <label className="f">Messenger link<input type="text" defaultValue={shop.messenger} /></label>
        <label className="f">Address<input type="text" defaultValue={shop.address} /></label>
        <label className="f">Store hours<textarea rows={3} defaultValue={shop.hours} /></label>
        <div className="toolbar"><button type="button" className="btn">Save changes</button></div>
      </form>
    </>
  )
}
