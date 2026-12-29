import { useState } from 'react'

/** A small square photo for tables. If the photo is missing or cannot load, a soft placeholder shows instead of a blank box. */
export default function Thumb({ src, className = 'size-14' }: { src: string | null; className?: string }) {
  const [failed, setFailed] = useState(false)
  const box = `${className} shrink-0 rounded-lg border border-line`
  if (!src || failed) {
    return (
      <div aria-hidden="true" className={`${box} grid place-items-center bg-[linear-gradient(160deg,#F6C9DC,#e1f0ee)] text-[1.1rem]`}>
        🌸
      </div>
    )
  }
  return <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className={`${box} block bg-blush-light object-cover`} />
}
