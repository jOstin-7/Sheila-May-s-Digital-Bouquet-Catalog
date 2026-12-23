import { useState, type ReactNode } from 'react'
import { useApi } from '../lib/api.ts'

type Counts = { views: number; contacts: number }
type Day = Counts & { date: string }
type Arrangement = Counts & { id: number; name: string }
type Tag = { id: number; name: string; listings: number; views: number }
type Data = {
  daily: Day[]
  arrangements: Arrangement[]
  demand: { categories: Tag[]; occasions: Tag[]; flowerTypes: Tag[] }
  seasonal: { id: number; name: string; month: string; views: number }[]
}

const total = (rows: Counts[], key: keyof Counts) => rows.reduce((sum, r) => sum + r[key], 0)
const percent = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1).replace(/\.0$/, '')}%` : '–')
const shortDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

function Panel({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <p className="mt-0 text-[.9rem] text-stone">{note}</p>
      {children}
    </section>
  )
}

function change(now: number, before: number) {
  if (!before) return now ? 'none the week before' : 'no change'
  const diff = Math.round(((now - before) / before) * 100)
  return diff === 0 ? 'same as the week before' : `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}% vs the week before (${before})`
}

function DailyChart({ label, days, field, color }: { label: string; days: Day[]; field: keyof Counts; color: string }) {
  const max = Math.max(1, ...days.map((d) => d[field]))
  const week = total(days.slice(-7), field)
  return (
    <div className="mt-4">
      <p className="m-0 font-bold">
        {label}: {week} in the last 7 days <span className="font-normal text-stone">· {change(week, total(days.slice(-14, -7), field))}</span>
      </p>
      <div className="mt-2 flex h-28 items-end gap-px border-b border-line" role="img" aria-label={`${label} per day, last 30 days`}>
        {days.slice(-30).map((d) => (
          <div key={d.date} title={`${shortDate(d.date)}: ${d[field]}`} className="flex h-full flex-1 items-end">
            <div className={`w-full rounded-t-sm ${color}`} style={{ height: `${(d[field] / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[.75rem] text-stone">
        <span>{shortDate(days.slice(-30)[0].date)}</span>
        <span>Busiest day: {Math.max(0, ...days.slice(-30).map((d) => d[field]))}</span>
        <span>Today</span>
      </div>
    </div>
  )
}

function Funnel({ days }: { days: Day[] }) {
  const now = days.slice(-30)
  const before = days.slice(0, -30)
  const views = total(now, 'views')
  const contacts = total(now, 'contacts')
  const steps = [['Views', views], ['Contact clicks', contacts]] as const
  return (
    <Panel title="Views to contact" note="Last 30 days">
      {steps.map(([name, value]) => (
        <div className="my-2 grid grid-cols-[110px_1fr_48px] items-center gap-3" key={name}>
          <span>{name}</span>
          <div className="flex h-7 justify-center rounded bg-blush">
            <div className="rounded bg-magenta" style={{ width: `${views ? Math.min(100, (value / views) * 100) : 0}%` }} />
          </div>
          <span>{value}</span>
        </div>
      ))}
      <p className="mb-0">
        <b className="font-serif text-[2rem] font-normal text-magenta">{percent(contacts, views)}</b> contact rate
        <span className="text-stone"> · previous 30 days: {percent(total(before, 'contacts'), total(before, 'views'))}</span>
      </p>
      <p className="mb-0 text-[.85rem] text-stone">If this is low, check the photos, prices and ordering steps.</p>
    </Panel>
  )
}

function Performance({ rows }: { rows: Arrangement[] }) {
  // "High" means at least the average of all arrangements, and more than zero.
  const average = (key: keyof Counts) => total(rows, key) / (rows.length || 1)
  const high = (r: Arrangement, key: keyof Counts) => r[key] > 0 && r[key] >= average(key)
  const groups = [
    { title: 'Feature it and make more', note: 'High views, high contacts', views: true, contacts: true },
    { title: 'Promote it', note: 'Low views, high contacts', views: false, contacts: true },
    { title: 'Check price and photo', note: 'High views, low contacts', views: true, contacts: false },
    { title: 'Retire or rework', note: 'Low views, low contacts', views: false, contacts: false },
  ]
  const hasData = total(rows, 'views') + total(rows, 'contacts') > 0
  return (
    <Panel title="Arrangement performance" note="Last 30 days, compared with the average arrangement. A newly added one needs time before you judge it.">
      {!hasData ? (
        <p className="text-stone">No views or contact clicks yet.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {groups.map((g) => {
            const list = rows.filter((r) => high(r, 'views') === g.views && high(r, 'contacts') === g.contacts)
            return (
              <div key={g.title} className="rounded-xl border border-line p-4">
                <h3 className="m-0">{g.title} ({list.length})</h3>
                <p className="mb-2 text-[.8rem] text-stone">{g.note}</p>
                <ul className="m-0 max-h-48 list-none overflow-y-auto p-0 text-[.9rem]">
                  {list.map((r) => (
                    <li key={r.id} className="flex justify-between gap-3 border-t border-line py-1">
                      <span>{r.name}</span>
                      <span className="whitespace-nowrap text-stone">{r.views} views · {r.contacts} contacts</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </Panel>
  )
}

function Demand({ demand, arrangements }: { demand: Data['demand']; arrangements: Arrangement[] }) {
  const [key, setKey] = useState<keyof Data['demand']>('occasions')
  const views = total(arrangements, 'views')
  const count = arrangements.length
  return (
    <Panel title="Demand vs supply" note="Share of views in the last 30 days against share of listings. An arrangement can have several tags, so shares can add up to more than 100%.">
      <label className="field max-w-[260px]">
        Compare by
        <select value={key} onChange={(e) => setKey(e.target.value as keyof Data['demand'])}>
          <option value="occasions">Occasion</option>
          <option value="categories">Category</option>
          <option value="flowerTypes">Flower type</option>
        </select>
      </label>
      <div className="mt-4">
        {demand[key].map((t) => (
          <div key={t.id} className="my-3 grid grid-cols-1 gap-1 md:grid-cols-[200px_1fr] md:gap-3">
            <span>{t.name}</span>
            <div className="grid gap-1 text-[.8rem]">
              {[
                { label: 'Views', part: t.views, whole: views, color: 'bg-magenta', text: percent(t.views, views) },
                { label: 'Listings', part: t.listings, whole: count, color: 'bg-leaf', text: `${t.listings} of ${count}` },
              ].map((bar) => (
                <div key={bar.label} className="grid grid-cols-[60px_1fr_70px] items-center gap-2">
                  <span className="text-stone">{bar.label}</span>
                  <div className="h-2 rounded-full bg-blush">
                    <div className={`h-2 rounded-full ${bar.color}`} style={{ width: `${bar.whole ? (bar.part / bar.whole) * 100 : 0}%` }} />
                  </div>
                  <span>{bar.text}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function Seasonal({ rows }: { rows: Data['seasonal'] }) {
  const months = [...new Set(rows.map((r) => r.month))]
  const occasions = [...new Map(rows.map((r) => [r.id, r.name]))]
  const max = Math.max(1, ...rows.map((r) => r.views))
  const monthsWithViews = new Set(rows.filter((r) => r.views > 0).map((r) => r.month)).size
  return (
    <Panel title="Seasonal trends by occasion" note="Views per month, last 12 months. Darker means more views.">
      {monthsWithViews < 3 && <p className="text-stone">This needs a few months of data before it shows a pattern.</p>}
      <div className="overflow-x-auto">
        <table className="w-full border-separate border-spacing-0.5 text-center text-[.8rem]">
          <thead>
            <tr>
              <th className="text-left">Occasion</th>
              {months.map((m) => <th key={m} title={m} className="font-bold">{m.slice(0, 3)}</th>)}
            </tr>
          </thead>
          <tbody>
            {occasions.map(([id, name]) => (
              <tr key={id}>
                <th className="text-left font-normal whitespace-nowrap">{name}</th>
                {rows.filter((r) => r.id === id).map((r) => (
                  <td
                    key={r.month}
                    title={`${name}, ${r.month}: ${r.views} views`}
                    className={`min-w-9 rounded py-1.5 ${r.views / max > 0.55 ? 'text-white' : ''}`}
                    style={{ background: `rgb(179 32 95 / ${r.views ? 0.12 + 0.88 * (r.views / max) : 0.04})` }}
                  >
                    {r.views}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

export default function Insights() {
  const { data, error } = useApi<Data>('/admin/insights')
  if (error) return <p role="alert" className="text-[#b42318]">{error}</p>
  if (!data) return <p className="text-stone">Loading insights…</p>
  return (
    <div className="mt-10">
      <Panel title="Views and contact clicks" note="Per day, last 30 days">
        <DailyChart label="Views" days={data.daily} field="views" color="bg-magenta" />
        <DailyChart label="Contact clicks" days={data.daily} field="contacts" color="bg-leaf" />
      </Panel>
      <Funnel days={data.daily} />
      <Performance rows={data.arrangements} />
      <Demand demand={data.demand} arrangements={data.arrangements} />
      <Seasonal rows={data.seasonal} />
    </div>
  )
}
