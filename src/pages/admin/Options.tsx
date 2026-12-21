import { categories, colors, flowerTypes, occasions } from '../../data/sample.ts'

const linkBtn = 'cursor-pointer pl-3 text-magenta hover:text-magenta-dark hover:underline'

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mb-5 border border-line bg-white p-5">
      <h2>{title}</h2>
      <ul className="mb-3 [&_li]:flex [&_li]:items-center [&_li]:border-b [&_li]:border-line [&_li]:py-1.5 [&_span]:mr-auto">
        {items.map((i) => <li key={i}><span>{i}</span><button type="button" className={linkBtn}>Rename</button><button type="button" className={linkBtn}>Remove</button></li>)}
      </ul>
      <div className="my-4 flex flex-wrap items-center gap-3"><input type="text" className="max-w-[280px]" placeholder={`New ${title.toLowerCase()} name`} /><button type="button" className="btn">Add</button></div>
    </section>
  )
}

export default function Options() {
  return (
    <>
      <h1>Filter options</h1>
      <p>These lists appear in the catalog filters and the Occasions menu.</p>
      <List title="Categories" items={categories} />
      <List title="Occasions" items={occasions.map((o) => o.name)} />
      <List title="Flower types" items={flowerTypes} />
      <List title="Colors" items={colors} />
      <section className="mb-5 border border-line bg-white p-5">
        <h2>Flower count groups</h2>
        <table className="tbl">
          <thead><tr><th>Group</th><th>From</th><th>To</th></tr></thead>
          <tbody>
            <tr><td>By threes</td><td>3</td><td>5</td></tr>
            <tr><td>By sixes</td><td>6</td><td>11</td></tr>
            <tr><td>By the dozen and more</td><td>12</td><td>and up</td></tr>
          </tbody>
        </table>
      </section>
    </>
  )
}
