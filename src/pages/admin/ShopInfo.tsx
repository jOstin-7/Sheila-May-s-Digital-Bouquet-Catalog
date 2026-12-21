import { shop } from '../../data/sample.ts'

export default function ShopInfo() {
  return (
    <>
      <h1>Shop info</h1>
      <form className="grid max-w-[720px] gap-[18px]">
        <label className="field">Shop description<textarea rows={4} defaultValue="Shop story placeholder." /></label>
        <label className="field">Phone<input type="text" defaultValue={shop.phone} /></label>
        <label className="field">Messenger link<input type="text" defaultValue={shop.messenger} /></label>
        <label className="field">Address<input type="text" defaultValue={shop.address} /></label>
        <label className="field">Store hours<textarea rows={3} defaultValue={shop.hours} /></label>
        <div className="my-4 flex flex-wrap items-center gap-3"><button type="button" className="btn btn-leaf">Save changes</button></div>
      </form>
    </>
  )
}
