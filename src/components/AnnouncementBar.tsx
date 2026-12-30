import { useEffect, useRef, useState } from 'react'

const SPEED = 90 // pixels per second, the same on phones and wide screens

/** A band as tall as the navbar, with the text sliding from right to left. Pauses while pointed at. */
export default function AnnouncementBar({ message }: { message: string }) {
  const band = useRef<HTMLElement>(null)
  const text = useRef<HTMLParagraphElement>(null)
  const [seconds, setSeconds] = useState(20)

  useEffect(() => {
    const measure = () => {
      if (band.current && text.current) setSeconds((band.current.offsetWidth + text.current.offsetWidth) / SPEED)
    }
    const observer = new ResizeObserver(measure)
    if (band.current) observer.observe(band.current)
    if (text.current) observer.observe(text.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={band} aria-label="Announcement" className="@container group flex h-[72px] items-center motion-reduce:h-auto motion-reduce:min-h-[72px] overflow-hidden bg-magenta-dark text-white">
      {/* Visitors who turned motion off get the text standing still, wrapped so all of it can be read. */}
      <p
        ref={text}
        style={{ animationDuration: `${seconds}s` }}
        className="m-0 w-max max-w-none shrink-0 animate-marquee text-[length:clamp(2rem,7vw,3rem)] leading-tight font-extrabold whitespace-nowrap group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:shrink motion-reduce:animate-none motion-reduce:px-4 motion-reduce:text-center motion-reduce:py-2 motion-reduce:text-[1.4rem] motion-reduce:whitespace-normal"
      >
        {message}
      </p>
    </section>
  )
}
