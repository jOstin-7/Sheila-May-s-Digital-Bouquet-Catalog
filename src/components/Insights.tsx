import ScrollHints from './ScrollHints.tsx'
import { useState, type ReactNode } from 'react'
import { RowsSkeleton } from './Skeleton.tsx'
import { useApi } from '../lib/api.ts'
import type { Period } from '../lib/periods.ts'

type Counts = { views: number; contacts: number }
type Day = Counts & { date: string }
type Tag = { id: number; name: string; listings: number; views: number }
type Data = {
  daily: Day[]
  range: string
  listings: number
  demand: { categories: Tag[]; occasions: Tag[]; flowerTypes: Tag[] }
  seasonal: { id: number; name: string; month: string; views: number }[]
}

const total = (rows: Counts[], key: keyof Counts) => rows.reduce((sum, r) => sum + r[key], 0)
const percent = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1).replace(/\.0$/, '')}%` : '–')
const shortDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

function Panel({ title, note, children, className = '' }: { title: string; note: string; children: ReactNode; className?: string }) {
  return (
    <section className={`panel !mb-0 !p-4 ${className}`}>
      <h2 className="!mb-0 !text-[1.25rem]">{title}</h2>
      <p className="mt-0 mb-1 text-[.8rem] text-stone">{note}</p>
      {children}
    </section>
  )
}

function change(now: number, before: number, noun: string) {
  if (!before) return now ? `none the ${noun} before` : 'no change'
  const diff = Math.round(((now - before) / before) * 100)
  return diff === 0 ? `same as the ${noun} before` : `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}% vs the ${noun} before (${before})`
}

/** One bar per day, or per month when a whole year is shown. */
function bars(days: Day[], field: keyof Counts, period: Period) {
  if (period.id !== 'year') return days.map((d) => ({ key: d.date, label: shortDate(d.date), value: d[field] }))
  const months = new Map<string, number>()
  days.forEach((d) => months.set(d.date.slice(0, 7), (months.get(d.date.slice(0, 7)) ?? 0) + d[field]))
  return [...months].map(([key, value]) => ({ key, label: new Date(`${key}-01T00:00:00`).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }), value }))
}

function DailyChart({ label, days, field, color, period }: { label: string; days: Day[]; field: keyof Counts; color: string; period: Period }) {
  const list = bars(days.slice(-period.days), field, period)
  const max = Math.max(1, ...list.map((b) => b.value))
  const now = total(days.slice(-period.days), field)
  const each = period.id === 'year' ? 'month' : 'day'
  return (
    <div className="mt-2">
      <p className="m-0 text-[.9rem] font-bold">
        {label}: {now} in the last {period.days} days <span className="font-normal text-stone">· {change(now, total(days.slice(0, -period.days), field), period.noun)}</span>
      </p>
      <div className="mt-1 flex h-20 items-end gap-px border-b border-line" role="img" aria-label={`${label} per ${each}, last ${period.days} days`}>
        {list.map((b) => (
          <div key={b.key} title={`${b.label}: ${b.value}`} className="flex h-full flex-1 items-end">
            <div className={`w-full rounded-t-sm ${color}`} style={{ height: `${(b.value / max) * 100}%` }} />
          </div>
        ))}
      </div>
      {/* A date under every bar. Thirty of them only fit when written upwards. */}
      <div className="mt-1 flex gap-px text-stone" aria-hidden="true">
        {list.map((b) => (
          <span key={b.key} className={`min-w-0 flex-1 text-center leading-tight ${period.id === 'month' ? 'flex justify-center text-[.65rem]' : 'text-[.7rem]'}`}>
            <span className={period.id === 'month' ? 'rotate-180 whitespace-nowrap [writing-mode:vertical-rl]' : ''}>{b.label}</span>
          </span>
        ))}
      </div>
      <p className="mt-0.5 mb-0 text-[.7rem] text-stone">Busiest {each}: {Math.max(0, ...list.map((b) => b.value))}</p>
    </div>
  )
}

function Funnel({ days, period }: { days: Day[]; period: Period }) {
  const now = days.slice(-period.days)
  const before = days.slice(0, -period.days)
  const views = total(now, 'views')
  const contacts = total(now, 'contacts')
  const steps = [['Views', views], ['Contact clicks', contacts]] as const
  return (
    <Panel title="Views to contact" note={`Last ${period.days} days`}>
      {steps.map(([name, value]) => (
        <div className="my-1 grid grid-cols-[100px_1fr_40px] items-center gap-3 text-[.9rem]" key={name}>
          <span>{name}</span>
          <div className="flex h-5 rounded-full bg-blush">
            <div className="rounded-full bg-magenta" style={{ width: `${views ? Math.min(100, (value / views) * 100) : 0}%` }} />
          </div>
          <span>{value}</span>
        </div>
      ))}
      <p className="mt-2 mb-0">
        <b className="font-serif text-[1.6rem] font-normal text-magenta">{percent(contacts, views)}</b> contact rate
        <span className="text-stone"> · previous {period.days} days: {percent(total(before, 'contacts'), total(before, 'views'))}</span>
      </p>
      <p className="mt-1 mb-0 text-[.8rem] text-stone">If this is low, check the photos, prices and ordering steps.</p>
    </Panel>
  )
}

function Demand({ demand, days, count, period }: { demand: Data['demand']; days: Day[]; count: number; period: Period }) {
  const [key, setKey] = useState<keyof Data['demand']>('occasions')
  const views = total(days.slice(-period.days), 'views')
  return (
    <Panel className="lg:absolute lg:inset-0 lg:flex lg:flex-col" title="Demand vs supply" note={`Share of views in the last ${period.days} days against share of listings. An arrangement can have several tags, so shares can add up to more than 100%.`}>
      <label className="field max-w-[220px] !gap-1 text-[.9rem]">
        Compare by
        <select value={key} onChange={(e) => setKey(e.target.value as keyof Data['demand'])}>
          <option value="occasions">Occasion</option>
          <option value="categories">Category</option>
          <option value="flowerTypes">Flower type</option>
        </select>
      </label>
      <div className="mt-2 max-h-72 overflow-y-auto pr-1 lg:max-h-none lg:min-h-0 lg:flex-1">
        {demand[key].map((t) => (
          <div key={t.id} className="my-1.5 grid grid-cols-1 gap-0.5 md:grid-cols-[130px_1fr] md:gap-3">
            <span>{t.name}</span>
            <div className="grid gap-0.5 text-[.75rem]">
              {[
                { label: 'Views', part: t.views, whole: views, color: 'bg-magenta', text: percent(t.views, views) },
                { label: 'Listings', part: t.listings, whole: count, color: 'bg-leaf', text: `${t.listings} of ${count}` },
              ].map((bar) => (
                <div key={bar.label} className="grid grid-cols-[48px_1fr_64px] items-center gap-2">
                  <span className="text-stone">{bar.label}</span>
                  <div className="h-1.5 rounded-full bg-blush">
                    <div className={`h-1.5 rounded-full ${bar.color}`} style={{ width: `${bar.whole ? (bar.part / bar.whole) * 100 : 0}%` }} />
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

function Seasonal({ rows, period, className }: { rows: Data['seasonal']; period: Period; className?: string }) {
  const months = [...new Set(rows.map((r) => r.month))]
  const occasions = [...new Map(rows.map((r) => [r.id, r.name]))]
  const max = Math.max(1, ...rows.map((r) => r.views))
  return (
    <Panel className={className} title="Trends by occasion" note={{ week: 'Views per day, last 7 days.', month: 'Views per week, last 30 days. Each column is one 7-day span with its dates shown; the oldest may be shorter.', year: 'Views per month, last 365 days; the oldest month may be partial.' }[period.id] + ' Darker means more views.'}>
      <ScrollHints>
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0.5 text-center text-[.72rem]">
            <thead>
              <tr>
                <th className="text-left">Occasion</th>
                {months.map((m) => <th key={m} title={period.id === 'month' ? `Week of ${m}` : m} className="font-bold">{m}</th>)}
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
                      className={`min-w-8 rounded py-0.5 ${r.views / max > 0.55 ? 'text-white' : ''}`}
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
      </ScrollHints>
    </Panel>
  )
}

export default function Insights({ period }: { period: Period }) {
  const { data, error } = useApi<Data>(`/admin/insights?range=${period.id}`)
  if (error) return <p role="alert" className="text-[#b42318]">{error}</p>
  // Figures from another period are not shown while the chosen one loads.
  if (!data || data.range !== period.id) return <div className="mt-6"><RowsSkeleton rows={4} /></div>
  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="grid content-start gap-4">
        <Panel title="Views and contact clicks" note={`Per ${period.id === 'year' ? 'month' : 'day'}, last ${period.days} days`}>
          <DailyChart label="Views" days={data.daily} field="views" color="bg-magenta" period={period} />
          <DailyChart label="Contact clicks" days={data.daily} field="contacts" color="bg-leaf" period={period} />
        </Panel>
        <Funnel days={data.daily} period={period} />
      </div>
      {/* On wide screens this card is exactly as tall as the two charts beside it, and its list scrolls inside. */}
      <div className="relative min-h-0">
        <Demand demand={data.demand} days={data.daily} count={data.listings} period={period} />
      </div>
      <Seasonal rows={data.seasonal} period={period} className="lg:col-span-2" />
    </div>
  )
}
