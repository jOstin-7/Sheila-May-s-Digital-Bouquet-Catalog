import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Insights from '../../components/Insights.tsx'
import { useApi, type Dashboard as Data } from '../../lib/api.ts'

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-2xl border border-magenta/20 bg-white p-5 shadow-[0_6px_18px_rgba(138,22,72,.08)]">
      <b className="block font-serif text-[2.4rem] leading-none font-normal text-magenta">{value}</b>
      <span className="mt-2 block text-[.8rem] font-bold tracking-[.1em] text-stone uppercase">{label}</span>
    </div>
  )
}

/** "Good morning", "Good afternoon" or "Good evening", from the hour on this computer's clock. */
function greeting(now: Date) {
  const hour = now.getHours()
  if (hour >= 5 && hour < 12) return 'Good morning!'
  if (hour >= 12 && hour < 18) return 'Good afternoon!'
  return 'Good evening!'
}

/** The greeting, today's date and the time, updated every second, in the computer's own time zone. */
function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div>
      <h1 style={{ fontSize: 'clamp(2.8rem, 5.5vw, 4.2rem)', margin: '0 0 0.15rem' }}>{greeting(now)}</h1>
      <p className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-[.95rem] text-[#8a5470]">
        <span>{now.toLocaleDateString(undefined, { weekday: 'long' })}</span>
        <span>{now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        <span>{now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</span>
      </p>
    </div>
  )
}

export default function Dashboard() {
  const { data, error } = useApi<Data>('/admin/dashboard')
  return (
    <>
      <Clock />
      <h2 className="mt-12 mb-4">Dashboard</h2>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      <div className="mb-6 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-4">
        <Stat value={data?.arrangements ?? '–'} label="Arrangements" />
        <Stat value={data?.viewsThisWeek ?? '–'} label="Views this week" />
        <Stat value={data?.contactClicksThisWeek ?? '–'} label="Contact clicks this week" />
      </div>
      <div className="my-4 flex flex-wrap items-center gap-3">
        <Link to="/admin/products/new" className="btn btn-leaf">Add arrangement</Link>
        <Link to="/admin/analytics" className="btn btn-ghost">See analytics</Link>
        <Link to="/admin/present" className="btn btn-ghost">Start presentation</Link>
      </div>
      <h2>Most viewed this week</h2>
      {data && data.mostViewed.length === 0 ? (
        <p className="text-stone">No views yet this week.</p>
      ) : (
        <table className="tbl">
          <thead><tr><th>Arrangement</th><th>Views</th></tr></thead>
          <tbody>{data?.mostViewed.map((p) => <tr key={p.id}><td>{p.name}</td><td>{p.views}</td></tr>)}</tbody>
        </table>
      )}
      <Insights />
    </>
  )
}
