import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = { title: string; count: number; children: ReactNode }

/** A table heading that opens its own filter. The menu floats above the table, so scrolling cannot cut it off. */
export default function ColumnFilter({ title, count, children }: Props) {
  const [at, setAt] = useState<{ top: number; left: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!at) return
    const close = () => setAt(null)
    const outside = (e: Event) => {
      const t = e.target as Node
      if (!menu.current?.contains(t) && !button.current?.contains(t)) close()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      button.current?.focus()
    }
    document.addEventListener('mousedown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    // The menu is placed once, so it closes if the page or table moves under it.
    document.addEventListener('scroll', outside, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
      document.removeEventListener('scroll', outside, true)
      window.removeEventListener('resize', close)
    }
  }, [at])

  function toggle() {
    if (at) return setAt(null)
    const r = button.current!.getBoundingClientRect()
    setAt({ top: r.bottom + 8, left: Math.max(8, Math.min(r.left, window.innerWidth - 248)) })
  }

  return (
    <th>
      <button ref={button} type="button" className={`col-filter ${count ? 'is-active' : ''}`} aria-expanded={!!at} title={`Filter by ${title.toLowerCase()}`} onClick={toggle}>
        {title}
        {count > 0 && <span className="col-count">{count}</span>}
        <span aria-hidden="true" className="text-[.6rem]">▼</span>
      </button>
      {at && (
        <div ref={menu} role="group" aria-label={`${title} filter`} className="col-menu" style={at}>
          {children}
        </div>
      )}
    </th>
  )
}
