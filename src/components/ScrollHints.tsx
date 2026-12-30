import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Wraps one sideways-scrolling element. Left and right arrows appear only while there is more to see
 * on that side. Tapping one moves most of a screen along. A slider with a flower thumb sits under it,
 * pink by default and white inside green areas (see index.css).
 */
export default function ScrollHints({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ left: false, right: false })
  const [at, setAt] = useState(0)

  useEffect(() => {
    const el = box.current?.firstElementChild as HTMLElement | null
    if (!el) return
    const check = () => {
      const room = el.scrollWidth - el.clientWidth
      setAt(room > 0 ? Math.round((el.scrollLeft / room) * 100) : 0)
      const left = el.scrollLeft > 4
      const right = el.scrollLeft < el.scrollWidth - el.clientWidth - 4
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }))
    }
    check()
    el.addEventListener('scroll', check, { passive: true })
    // The width of the screen or the content can change after the first draw.
    const size = new ResizeObserver(check)
    size.observe(el)
    const content = new MutationObserver(check)
    content.observe(el, { childList: true, subtree: true, characterData: true })
    document.fonts?.ready.then(check)
    return () => {
      el.removeEventListener('scroll', check)
      size.disconnect()
      content.disconnect()
    }
  }, [])

  const move = (way: 1 | -1) => {
    const el = box.current?.firstElementChild
    el?.scrollBy({ left: way * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  const slide = (to: number) => {
    const el = box.current?.firstElementChild
    if (el) el.scrollLeft = (to / 100) * (el.scrollWidth - el.clientWidth)
  }

  return (
    <div className="w-full max-w-full min-w-0">
    <div className="relative">
      <div ref={box} className="scroll-contents contents">{children}</div>
      {(['left', 'right'] as const).map((side) =>
        more[side] ? (
          <div key={side} className={`pointer-events-none absolute inset-y-0 z-10 ${side === 'left' ? 'left-0' : 'right-0'}`}>
            {/* Sticky, so the arrow of a tall table stays on screen */}
            <div className="sticky top-1/2 flex h-full max-h-full items-center">
              <button type="button" aria-label={`Scroll ${side}`} className={`scroll-arrow scroll-arrow-${side}`} onClick={() => move(side === 'left' ? -1 : 1)}>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d={side === 'left' ? 'M10 3L5 8l5 5' : 'M6 3l5 5-5 5'} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        ) : null,
      )}
    </div>
      {(more.left || more.right) && (
        <input type="range" min={0} max={100} value={at} aria-label="Scroll sideways" className="flower-slider" onChange={(e) => slide(Number(e.target.value))} />
      )}
    </div>
  )
}
