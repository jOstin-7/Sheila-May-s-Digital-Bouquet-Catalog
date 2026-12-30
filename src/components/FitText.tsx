import { useLayoutEffect, useRef } from 'react'

/** Text that gets smaller until its longest word fits the width it has, so it never spills or splits mid-word. */
export default function FitText({ children }: { children: string }) {
  const box = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => {
      el.style.fontSize = '' // start again from the normal size, in case there is now more room
      let size = parseFloat(getComputedStyle(el).fontSize)
      while (el.scrollWidth > el.clientWidth && size > 7) {
        size -= 0.5
        el.style.fontSize = `${size}px`
      }
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    document.fonts?.ready.then(fit)
    return () => watch.disconnect()
  }, [children])

  return (
    <span ref={box} className="block w-full min-w-0 [overflow-wrap:normal]">
      {children}
    </span>
  )
}
