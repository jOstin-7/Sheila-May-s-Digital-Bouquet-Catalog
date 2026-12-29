import { useState } from 'react'
import { RowsSkeleton } from './Skeleton.tsx'
import type { Period } from '../lib/periods.ts'
import { Link } from 'react-router-dom'
import { useApi } from '../lib/api.ts'
import PanelTag from './PanelTag.tsx'

type Row = { id: number; name: string; image: string | null; views: number; contacts: number }
type Data = { range: string; views: number; contacts: number; arrangements: number; top: Row[]; least: Row[] }

const medals = ['bg-[#d9a520]', 'bg-[#8f9aa3]', 'bg-[#b0713a]']

/** The main photo, or a plain pink square when there is none or the file is missing. */
function Photo({ row, className }: { row: Row; className: string }) {
  const [broken, setBroken] = useState(false)
  return row.image && !broken ? (
    <img src={row.image} alt="" onError={() => setBroken(true)} className={`shrink-0 rounded-lg object-cover ${className}`} />
  ) : (
    <span className={`shrink-0 rounded-lg bg-blush ${className}`} />
  )
}

function Total({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="rounded-xl border border-leaf/20 bg-white px-4 py-2">
      <b className="block font-serif text-[1.6rem] leading-none font-normal text-leaf-dark">{value}</b>
      <span className="mt-1 block text-[.75rem] font-bold tracking-[.1em] text-stone uppercase">{label}</span>
    </div>
  )
}

/** One ranked list. Each row opens the arrangement's edit page. */
function Ranking({ title, note, rows, empty, badge }: { title: string; note: string; rows: Row[]; empty: string; badge: (i: number) => string }) {
  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-leaf/25 bg-white">
      <div className="border-b border-line px-3 py-2">
        <h3 className="m-0 font-serif text-[1.25rem] font-normal text-leaf-dark">{title}</h3>
        <p className="m-0 text-[.8rem] text-stone">{note}</p>
      </div>
      {rows.length === 0 ? (
        <p className="px-3 text-stone">{empty}</p>
      ) : (
        <ol className="m-0 list-none p-0">
          {rows.map((r, i) => (
            <li key={r.id} className="border-t border-line first:border-t-0">
              <Link to={`/admin/products/${r.id}/edit`} className="grid grid-cols-[1.9rem_2.75rem_minmax(0,1fr)] items-center gap-3 px-3 py-2 text-ink no-underline hover:bg-leaf-tint">
                <span className={`grid size-7 place-items-center rounded-full text-[.85rem] font-bold ${badge(i)}`}>{i + 1}</span>
                <Photo row={r} className="size-11" />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{r.name}</span>
                  <span className="block text-[.85rem] text-stone"><b>{r.views}</b> views · <b>{r.contacts}</b> contacts</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default function TopArrangements({ period }: { period: Period }) {
  const { data, error } = useApi<Data>(`/admin/performance?range=${period.id}`)
  // Figures still on screen from another period are hidden until the chosen one arrives.
  const current = data?.range === period.id ? data : null

  return (
    <section className="panel green-panel relative mt-5 !p-4" aria-label="Arrangement performance">
      <PanelTag green>Arrangement performance</PanelTag>
      <div className="mb-3 grid grid-cols-3 gap-3">
        <Total value={current?.views ?? '–'} label="Views" />
        <Total value={current?.contacts ?? '–'} label="Contact clicks" />
        <Total value={current?.arrangements ?? '–'} label="Arrangements" />
      </div>

      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
      {!current && !error && <RowsSkeleton rows={5} />}
      {current && (
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
          <Ranking
            title="Top performing"
            note="Up to 10 with at least the average views, most viewed first."
            rows={current.top}
            empty={`No views in the last ${period.days} days.`}
            badge={(i) => (i < 3 ? `text-white ${medals[i]}` : 'bg-leaf-tint text-leaf-dark')}
          />
          <Ranking
            title="Least performing"
            note="Up to 10 below the average views, least viewed first. New arrangements may need more time."
            rows={current.least}
            empty="None is below the average."
            badge={() => 'bg-[#fdecea] text-[#b42318]'}
          />
        </div>
      )}
    </section>
  )
}
