import { categories, colors, flowerTypes, occasions } from '../../data/sample.ts'

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <ul className="edit-list">
        {items.map((i) => <li key={i}><span>{i}</span><button type="button" className="link">Rename</button><button type="button" className="link">Remove</button></li>)}
      </ul>
      <div className="toolbar"><input type="text" placeholder={`New ${title.toLowerCase()} name`} /><button type="button" className="btn">Add</button></div>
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
      <section className="panel">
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
