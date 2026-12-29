import { useState, type ReactNode } from 'react'
import ReportButton from '../../components/ReportButton.tsx'
import { RowsSkeleton } from '../../components/Skeleton.tsx'
import { Link } from 'react-router-dom'
import { useApi } from '../../lib/api.ts'
import { PERIODS, type Period } from '../../lib/periods.ts'

// ---------- Data ----------

type Day = { date: string; views: number; contacts: number }
type Slot = { key: number; views: number }
type Row = { id: number; name: string; views: number; contacts: number }
type Tag = { id: number; name: string; views: number }
type Overview = {
  range: string
  daily: Day[]
  weekday: Slot[]
  hour: Slot[]
  arrangements: Row[]
  byMonth: { label: string; views: number }[]
  tags: { occasions: Tag[]; categories: Tag[]; flowerTypes: Tag[] }
}

// One colour per kind of activity, used in the tiles, the legend and the charts.
const VIEW = '#b3205f'
const CONTACT = '#2f847c'
const SLICES = ['#b3205f', '#2f847c', '#d9a520', '#6b4fa3', '#2a8aa6', '#8f9aa3']

const sum = (rows: Day[], key: 'views' | 'contacts') => rows.reduce((t, r) => t + r[key], 0)
const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : '–')
const shortDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const hourName = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? 'am' : 'pm'}`

// ---------- Small building blocks ----------

function Card({ title, help, children, className = '' }: { title: string; help: string; children: ReactNode; className?: string }) {
  return (
    <section className={`panel !mb-0 !p-5 ${className}`}>
      <h2 className="!mb-0 !text-[1.3rem]">{title}</h2>
      <p className="mt-0.5 mb-3 text-[.85rem] text-stone">{help}</p>
      {children}
    </section>
  )
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl bg-blush-light p-4 text-center text-[.9rem] text-stone">{children}</p>
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="m-0 mb-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[.85rem]">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className="size-3 rounded-full" style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  )
}

/** The whole page is filtered by one period, written like the dashboard's. */
function PeriodPicker({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  return (
    <div role="group" aria-label="Period" className="flex gap-1 rounded-full border border-leaf/30 bg-white p-1">
      {PERIODS.map((p) => (
        <button
          key={p.id}
          type="button"
          aria-pressed={period.id === p.id}
          onClick={() => onChange(p)}
          className={`cursor-pointer rounded-full px-4 py-1.5 text-[.9rem] font-bold ${period.id === p.id ? 'bg-leaf-dark text-white' : 'text-leaf-dark hover:bg-leaf-tint'}`}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}

/** A big number with a plain "up or down compared with before" line. */
function Tile({ label, value, color, now, before, noun, hint }: { label: string; value: string; color: string; now: number; before: number; noun: string; hint: string }) {
  let change = <span className="text-stone">No change</span>
  if (!before && now) change = <span className="font-bold text-leaf-dark">New activity</span>
  else if (before && now !== before) {
    const diff = Math.round(((now - before) / before) * 100)
    change = <span className={`font-bold ${diff > 0 ? 'text-leaf-dark' : 'text-[#b42318]'}`}>{diff > 0 ? '▲' : '▼'} {Math.abs(diff)}%</span>
  }
  return (
    <div className="rounded-2xl border border-magenta/15 bg-white p-4 shadow-[0_6px_18px_rgba(138,22,72,.07)]" style={{ borderTop: `4px solid ${color}` }}>
      <span className="block text-[.78rem] font-bold tracking-[.1em] text-stone uppercase">{label}</span>
      <b className="my-1 block font-serif text-[2.3rem] leading-none font-normal text-ink">{value}</b>
      <span className="block text-[.82rem]">{change} <span className="text-stone">vs the {noun} before{before ? ` (${before})` : ''}</span></span>
      <span className="mt-1 block text-[.78rem] text-stone">{hint}</span>
    </div>
  )
}

// ---------- Charts ----------

const niceMax = (v: number) => {
  if (v <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(v))
  return [1, 2, 2.5, 5, 10].map((m) => m * pow).find((m) => m >= v) ?? v
}

/** Lines for views and contact clicks over time. Hover (or tap) a column to read the exact numbers. */
function Timeline({ days, period }: { days: Day[]; period: Period }) {
  // A year is drawn one point per week, so the lines stay readable.
  const grouped = period.id === 'year'
  const points = grouped
    ? Array.from({ length: Math.ceil(days.length / 7) }, (_, i) => {
        const chunk = days.slice(i * 7, i * 7 + 7)
        return { label: `Week of ${shortDate(chunk[0].date)}`, short: shortDate(chunk[0].date), views: sum(chunk, 'views'), contacts: sum(chunk, 'contacts') }
      })
    : days.map((d) => ({ label: shortDate(d.date), short: shortDate(d.date), views: d.views, contacts: d.contacts }))
  const W = 640
  const H = 230
  const L = 34
  const B = 26
  const T = 10
  const max = niceMax(Math.max(1, ...points.flatMap((p) => [p.views, p.contacts])))
  const x = (i: number) => L + (points.length === 1 ? (W - L) / 2 : (i / (points.length - 1)) * (W - L - 8))
  const y = (v: number) => T + (1 - v / max) * (H - T - B)
  const line = (key: 'views' | 'contacts') => points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ')
  const area = `${line('views')} L${x(points.length - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`
  const every = Math.ceil(points.length / 7)
  const colW = (W - L) / points.length
  return (
    <>
      <Legend items={[{ label: 'Views', color: VIEW }, { label: 'Contact clicks (asked how to order)', color: CONTACT }]} />
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Views and contact clicks over time">
        {[0, 1, 2, 3, 4].map((g) => {
          const v = (max / 4) * g
          return (
            <g key={g}>
              <line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke="#ece3e8" strokeWidth="1" />
              <text x={L - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#6b6468">{Number.isInteger(v) ? v : v.toFixed(1)}</text>
            </g>
          )
        })}
        <path d={area} fill={VIEW} opacity="0.08" />
        <path d={line('views')} fill="none" stroke={VIEW} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d={line('contacts')} fill="none" stroke={CONTACT} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.length <= 31 && points.map((p, i) => (
          <g key={p.label}>
            <circle cx={x(i)} cy={y(p.views)} r="3" fill={VIEW} />
            <circle cx={x(i)} cy={y(p.contacts)} r="3" fill={CONTACT} />
          </g>
        ))}
        {points.map((p, i) => i % every === 0 && (
          <text key={`l${p.label}`} x={x(i)} y={H - 7} textAnchor="middle" fontSize="11" fill="#6b6468">{p.short}</text>
        ))}
        {points.map((p, i) => (
          <rect key={`h${p.label}`} x={x(i) - colW / 2} y={T} width={colW} height={H - T - B} fill="transparent">
            <title>{`${p.label}\nViews: ${p.views}\nContact clicks: ${p.contacts}`}</title>
          </rect>
        ))}
      </svg>
    </>
  )
}

/** Plain columns. The tallest one is drawn in magenta, so "the busiest" is easy to spot. */
function Columns({ items, unit, labelEvery = 1, height = 'h-36' }: { items: { label: string; value: number; title?: string }[]; unit: string; labelEvery?: number; height?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  const top = Math.max(...items.map((i) => i.value))
  return (
    <>
      <div className={`flex ${height} items-end gap-1 border-b border-line`} role="img" aria-label={`${unit} by ${items.length} groups`}>
        {items.map((i) => (
          <div key={i.label} title={i.title ?? `${i.label}: ${i.value} ${unit}`} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
            {items.length <= 12 && <span className="mb-0.5 text-[.75rem] text-stone">{i.value || ''}</span>}
            <div className="rounded-t-md" style={{ height: `${(i.value / max) * 78}%`, minHeight: i.value ? 3 : 0, background: top > 0 && i.value === top ? VIEW : '#e9a4c0' }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1 text-stone" aria-hidden="true">
        {items.map((i, n) => <span key={i.label} className="min-w-0 flex-1 text-center text-[.7rem] whitespace-nowrap">{n % labelEvery === 0 ? i.label : ''}</span>)}
      </div>
    </>
  )
}

/** A ring split into slices, with a list of the same shares beside it. */
function Donut({ rows }: { rows: Tag[] }) {
  const shown = rows.filter((r) => r.views > 0)
  const total = shown.reduce((t, r) => t + r.views, 0)
  if (!total) return <Empty>No views in this period yet.</Empty>
  const head = shown.slice(0, 5)
  const rest = shown.slice(5).reduce((t, r) => t + r.views, 0)
  const slices = rest ? [...head, { id: -1, name: 'Everything else', views: rest }] : head
  let used = 0
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 42 42" className="size-36 shrink-0 -rotate-90" role="img" aria-label="Share of views">
        <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#fceaf2" strokeWidth="6" />
        {slices.map((s, i) => {
          const pct = (s.views / total) * 100
          const el = <circle key={s.id} cx="21" cy="21" r="15.9155" fill="none" stroke={SLICES[i]} strokeWidth="6" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-used}><title>{`${s.name}: ${s.views} views`}</title></circle>
          used += pct
          return el
        })}
      </svg>
      <ul className="m-0 min-w-[170px] flex-1 list-none p-0 text-[.9rem]">
        {slices.map((s, i) => (
          <li key={s.id} className="flex items-center gap-2 py-0.5">
            <span className="size-3 shrink-0 rounded-full" style={{ background: SLICES[i] }} />
            <span className="mr-auto truncate">{s.name}</span>
            <b>{percent(s.views, total)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Views, then contact clicks, each as a bar as long as its count. */
function Journey({ views, contacts }: { views: number; contacts: number }) {
  const steps = [
    { label: 'Opened an arrangement', value: views, color: VIEW },
    { label: 'Asked how to order', value: contacts, color: CONTACT },
  ]
  const max = Math.max(1, ...steps.map((s) => s.value))
  return (
    <>
      {steps.map((s) => (
        <div key={s.label} className="my-2">
          <div className="flex justify-between text-[.9rem]"><span>{s.label}</span><b>{s.value}</b></div>
          <div className="h-3.5 overflow-hidden rounded-full bg-blush"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(s.value / max) * 100}%`, background: s.color }} /></div>
        </div>
      ))}
      <p className="mt-3 mb-0 rounded-xl bg-blush-light p-3 text-[.9rem]">
        <b className="font-serif text-[1.6rem] font-normal text-magenta">{percent(contacts, views)}</b> of the people who opened an arrangement asked how to order.
        <span className="block text-[.8rem] text-stone">If this is low, check the photos, prices and ordering steps.</span>
      </p>
    </>
  )
}

/** A ranked list with a bar for the views and the other two numbers in words. */
function Ranking({ rows, empty }: { rows: Row[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.views))
  if (!rows.length) return <Empty>{empty}</Empty>
  return (
    <ol className="m-0 list-none p-0">
      {rows.map((r, i) => (
        <li key={r.id} className="my-1.5">
          <Link to={`/admin/products/${r.id}/edit`} className="grid grid-cols-[1.6rem_minmax(0,1fr)] items-center gap-2 rounded-lg p-1 text-ink no-underline hover:bg-blush-light">
            <span className="grid size-6 place-items-center rounded-full bg-leaf-tint text-[.75rem] font-bold text-leaf-dark">{i + 1}</span>
            <span className="min-w-0">
              <span className="flex justify-between gap-2 text-[.9rem]"><span className="truncate font-bold">{r.name}</span><b>{r.views}</b></span>
              <span className="block h-2 overflow-hidden rounded-full bg-blush"><span className="block h-2 rounded-full bg-[linear-gradient(90deg,#b3205f,#e0679a)]" style={{ width: `${(r.views / max) * 100}%` }} /></span>
              <span className="text-[.75rem] text-stone">{r.contacts} asked how to order</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

// ---------- Page ----------

type TagKey = keyof Overview['tags']
const TAG_TABS: { key: TagKey; label: string }[] = [
  { key: 'occasions', label: 'Occasion' },
  { key: 'categories', label: 'Category' },
  { key: 'flowerTypes', label: 'Flower type' },
]

export default function Analytics() {
  const [period, setPeriod] = useState<Period>(PERIODS[1])
  const [tagKey, setTagKey] = useState<TagKey>('occasions')
  const { data, error } = useApi<Overview>(`/admin/analytics/overview?range=${period.id}`)
  // Figures from another period are not shown while the chosen one loads.
  const current = data && data.range === period.id ? data : null

  let body: ReactNode = null
  if (current) {
    const now = current.daily.slice(-period.days)
    const before = current.daily.slice(0, -period.days)
    const views = sum(now, 'views')
    const contacts = sum(now, 'contacts')
    const beforeViews = sum(before, 'views')
    const rate = (c: number, v: number) => (v ? Math.round((c / v) * 1000) / 10 : 0)
    const best = (slots: Slot[]) => slots.reduce((a, b) => (b.views > a.views ? b : a), slots[0])
    const bestDay = best(current.weekday)
    const bestHour = best(current.hour)
    const topArrangement = current.arrangements[0]
    const topTag = current.tags.occasions[0]
    const noActivity = views + contacts === 0
    const boost = [...current.arrangements].reverse().slice(0, 5)

    const facts = [
      bestDay.views > 0 && { icon: '📅', text: <>Most people visit on <b>{DAYS[bestDay.key - 1]}s</b></> },
      bestHour.views > 0 && { icon: '🕖', text: <>Busiest time is around <b>{hourName(bestHour.key)}</b></> },
      (topArrangement?.views ?? 0) > 0 && { icon: '🌸', text: <>Most viewed: <b>{topArrangement.name}</b> ({topArrangement.views})</> },
      (topTag?.views ?? 0) > 0 && { icon: '🎀', text: <>Top occasion: <b>{topTag.name}</b></> },
    ].filter(Boolean) as { icon: string; text: ReactNode }[]

    body = (
      <>
        {noActivity && <Empty>Nothing has been recorded in this period yet. The charts fill in as visitors browse the catalog.</Empty>}

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Tile label="Views" value={String(views)} color={VIEW} now={views} before={beforeViews} noun={period.noun} hint="Times an arrangement was opened" />
          <Tile label="Contact clicks" value={String(contacts)} color={CONTACT} now={contacts} before={sum(before, 'contacts')} noun={period.noun} hint="People who asked how to order" />
          <Tile label="Contact rate" value={views ? `${rate(contacts, views)}%` : '–'} color="#6b4fa3" now={rate(contacts, views)} before={rate(sum(before, 'contacts'), beforeViews)} noun={period.noun} hint="Contact clicks out of all views" />
        </div>

        {facts.length > 0 && (
          <ul className="mt-4 mb-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 xl:grid-cols-4">
            {facts.map((f, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl bg-leaf-tint px-4 py-3 text-[.9rem]">
                <span className="text-[1.5rem]" aria-hidden="true">{f.icon}</span>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card title="Activity over time" help={`Each point is one ${period.id === 'year' ? 'week' : 'day'}. Hover or tap a point to see its numbers.`} className="lg:col-span-2">
            <Timeline days={now} period={period} />
          </Card>

          <Card title="From viewing to ordering" help="How many people who open an arrangement go on to ask how to order.">
            <Journey views={views} contacts={contacts} />
          </Card>

          <Card title="Where the interest goes" help="Share of views, by the tags your arrangements carry. Pick what to group by.">
            <div role="group" aria-label="Group by" className="mb-3 flex w-fit gap-1 rounded-full border border-leaf/30 bg-white p-1">
              {TAG_TABS.map((t) => (
                <button key={t.key} type="button" aria-pressed={tagKey === t.key} onClick={() => setTagKey(t.key)} className={`cursor-pointer rounded-full px-3 py-1 text-[.85rem] font-bold ${tagKey === t.key ? 'bg-leaf-dark text-white' : 'text-leaf-dark hover:bg-leaf-tint'}`}>{t.label}</button>
              ))}
            </div>
            <Donut rows={current.tags[tagKey]} />
          </Card>

          <Card title="Busiest days" help="Views by day of the week. The tallest column is the busiest.">
            <Columns items={current.weekday.map((s) => ({ label: DAYS[s.key - 1].slice(0, 3), value: s.views, title: `${DAYS[s.key - 1]}: ${s.views} views` }))} unit="views" />
          </Card>

          <Card title="Busiest hours" help="Views by time of day, shop time. Good times to post or reply to messages.">
            <Columns items={current.hour.map((s) => ({ label: hourName(s.key), value: s.views, title: `${hourName(s.key)}: ${s.views} views` }))} unit="views" labelEvery={3} />
          </Card>

          <Card title="Most viewed arrangements" help="The top 8, most viewed first. Click one to edit it.">
            <Ranking rows={current.arrangements.filter((r) => r.views > 0).slice(0, 8)} empty="No views in this period yet." />
          </Card>

          <Card title="Could use a boost" help="The five least viewed. Try a better photo, a new price or a spot on the home page.">
            <Ranking rows={boost} empty="Add arrangements to see which ones need a boost." />
          </Card>

          <Card title="Through the year" help="Views each month for the last 12 months, whatever period is chosen. Shows which seasons are busy." className="lg:col-span-2">
            <Columns items={current.byMonth.map((m) => ({ label: m.label.slice(0, 3), value: m.views, title: `${m.label}: ${m.views} views` }))} unit="views" height="h-40" />
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1 className="!mb-1">Analytics</h1>
          <p className="m-0 text-stone">How visitors find and use your catalog.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-bold text-leaf-dark">Show</span>
          <PeriodPicker period={period} onChange={setPeriod} />
          <ReportButton period={period} />
        </div>
      </div>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      {!current && !error && <div className="mt-6"><RowsSkeleton rows={6} /></div>}
      {body}
    </>
  )
}
