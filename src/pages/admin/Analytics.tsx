import { useApi, type AnalyticsData, type CountRow } from '../../lib/api.ts'

function Bars({ title, rows }: { title: string; rows: CountRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <section className="panel">
      <h2>{title}</h2>
      <p className="mt-0 text-[.9rem] text-stone">Last 30 days</p>
      {rows.length === 0 && <p className="text-stone">No arrangements yet.</p>}
      {rows.map((r) => (
        <div className="my-2 grid grid-cols-[120px_1fr_32px] items-center gap-3 lg:grid-cols-[220px_1fr_40px]" key={r.id}>
          <span>{r.name}</span>
          <div className="h-2.5 overflow-hidden rounded-full bg-blush"><div className="h-2.5 rounded-full bg-[linear-gradient(90deg,#b3205f,#e0679a)] transition-[width] duration-500" style={{ width: `${(r.count / max) * 100}%` }} /></div>
          <span>{r.count}</span>
        </div>
      ))}
    </section>
  )
}

export default function Analytics() {
  const { data, error } = useApi<AnalyticsData>('/admin/analytics')
  const maxMonth = Math.max(1, ...(data?.byMonth.map((m) => m.views) ?? []))
  return (
    <>
      <h1>Analytics</h1>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      {data && (
        <>
          <Bars title="Arrangement views" rows={data.views} />
          <Bars title="Card clicks" rows={data.cardClicks} />
          <Bars title="Contact button clicks" rows={data.contactClicks} />
          <section className="panel">
            <h2>Seasonal trends</h2>
            <p className="mt-0 text-[.9rem] text-stone">Views by month, last 12 months</p>
            <div className="mt-4 flex h-48 items-end gap-2" role="img" aria-label="Views by month">
              {data.byMonth.map((m) => (
                <div key={m.label} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center text-[.75rem] text-stone">
                  <span>{m.views}</span>
                  <div className="rounded-t-md bg-[linear-gradient(180deg,#e0679a,#b3205f)] transition-[height] duration-500" style={{ height: `${(m.views / maxMonth) * 80}%`, minHeight: m.views ? 2 : 0 }} />
                  <span className="mt-1 truncate">{m.label.slice(0, 3)}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="panel">
            <h2>Needs promotion</h2>
            {data.needsPromotion.length === 0 ? (
              <p>Add arrangements to see which ones need a boost.</p>
            ) : (
              <>
                <p>The arrangements with the fewest views in the last 30 days:</p>
                <ul>{data.needsPromotion.map((r) => <li key={r.id}>{r.name} ({r.count} {r.count === 1 ? 'view' : 'views'})</li>)}</ul>
              </>
            )}
          </section>
        </>
      )}
    </>
  )
}
