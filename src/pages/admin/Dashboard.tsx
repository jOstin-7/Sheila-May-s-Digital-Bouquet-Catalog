import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ReportButton from '../../components/ReportButton.tsx'
import Insights from '../../components/Insights.tsx'
import { PERIODS, type Period } from '../../lib/periods.ts'
import TopArrangements from '../../components/TopArrangements.tsx'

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
      <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', margin: '0 0 0.1rem' }}>{greeting(now)}</h1>
      <p className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-[.95rem] text-[#8a5470]">
        <span>{now.toLocaleDateString(undefined, { weekday: 'long' })}</span>
        <span>{now.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        <span>{now.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</span>
      </p>
    </div>
  )
}

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>(PERIODS[0])
  return (
    <>
      <Clock />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link to="/admin/products/new" className="btn btn-leaf">Add arrangement</Link>
        <Link to="/admin/analytics" className="btn btn-ghost">See analytics</Link>
        <Link to="/admin/present" className="btn btn-ghost">Start presentation</Link>
      </div>
      {/* One filter for everything below it */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="font-bold text-leaf-dark">Show figures for</span>
        <div role="group" aria-label="Period" className="flex gap-1 rounded-full border border-leaf/30 bg-white p-1">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" aria-pressed={period.id === p.id} onClick={() => setPeriod(p)} className={`cursor-pointer rounded-full px-4 py-1.5 text-[.9rem] font-bold ${period.id === p.id ? 'bg-leaf-dark text-white' : 'text-leaf-dark hover:bg-leaf-tint'}`}>
              {p.label}
            </button>
          ))}
        </div>
        <ReportButton period={period} />
      </div>
      <TopArrangements period={period} />
      <Insights period={period} />
    </>
  )
}
