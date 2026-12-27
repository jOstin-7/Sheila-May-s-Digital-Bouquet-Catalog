import { useRef, useState, type PointerEvent } from 'react'

const SCALE = 2.5
const clamp = (n: number) => Math.min(100, Math.max(0, n))

/**
 * A photo that zooms in when clicked or tapped, and out on the next one. While zoomed, a mouse
 * looks around by moving over it, and a finger by dragging. Give it a `key` of the photo so a new
 * photo starts zoomed out.
 */
export default function ZoomImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [zoomed, setZoomed] = useState(false)
  // The point the photo is enlarged around, in percent.
  const [at, setAt] = useState({ x: 50, y: 50 })
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null)

  const pointIn = (el: HTMLElement, x: number, y: number) => {
    const box = el.getBoundingClientRect()
    return { x: clamp(((x - box.left) / box.width) * 100), y: clamp(((y - box.top) / box.height) * 100) }
  }

  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!zoomed) return
    if (e.pointerType === 'mouse') return setAt(pointIn(e.currentTarget, e.clientX, e.clientY))
    const from = drag.current
    if (!from) return
    const dx = e.clientX - from.x
    const dy = e.clientY - from.y
    if (!from.moved && Math.hypot(dx, dy) < 6) return // a slightly shaky tap is still a tap
    drag.current = { x: e.clientX, y: e.clientY, moved: true }
    // The photo follows the finger.
    const { clientWidth: w, clientHeight: h } = e.currentTarget
    setAt((a) => ({ x: clamp(a.x - (dx / (w * (SCALE - 1))) * 100), y: clamp(a.y - (dy / (h * (SCALE - 1))) * 100) }))
  }

  return (
    <button
      type="button"
      aria-pressed={zoomed}
      aria-label={`Zoom photo of ${alt}`}
      title={zoomed ? 'Click to zoom out' : 'Click to zoom in'}
      className={`peer block overflow-hidden border-0 bg-transparent p-0 focus-visible:-outline-offset-4 ${zoomed ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'} ${className}`}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false } }}
      onPointerMove={move}
      onClick={(e) => {
        if (drag.current?.moved && e.detail) return // the end of a drag, not a tap
        // A keyboard press has no position, so it zooms to the middle.
        if (!zoomed) setAt(e.detail ? pointIn(e.currentTarget, e.clientX, e.clientY) : { x: 50, y: 50 })
        setZoomed(!zoomed)
      }}
      onKeyDown={(e) => {
        // Escape zooms out first, instead of also leaving the page it is on.
        if (e.key === 'Escape' && zoomed) {
          e.stopPropagation()
          setZoomed(false)
        }
      }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="size-full object-cover transition-transform duration-200 motion-reduce:transition-none"
        style={{ transform: zoomed ? `scale(${SCALE})` : undefined, transformOrigin: `${at.x}% ${at.y}%` }}
      />
    </button>
  )
}
