import { useEffect, useState } from 'react'

// Temporary placeholder photos (public/hero). Swap in the shop's own photos later.
const slides = [
  { src: '/hero/hero-1.jpg', alt: 'Red roses in a blue wrapped bouquet', position: 'center 40%' },
  { src: '/hero/hero-2.jpg', alt: 'Bouquet of red carnations, white blooms and yellow mums', position: 'center 45%' },
  { src: '/hero/hero-3.jpg', alt: 'Wrapped bouquets on display at the shop', position: 'center' },
  { src: '/hero/hero-4.jpg', alt: 'Standing flower arrangements at the shop entrance', position: 'center' },
  { src: '/hero/hero-5.jpg', alt: 'The shop front with bouquets on display', position: 'center' },
  { src: '/hero/hero-6.jpg', alt: "Sheila May's Blossoms shop sign", position: 'center' },
]
const SECONDS_PER_PHOTO = 5.5

/**
 * Photo panel for the right side of the hero. On wide screens it takes 45% of the hero and sits flush
 * against the right edge, with a gradient that melts its left side into the hero background. On
 * smaller screens it becomes a strip under the text. The photos cross-fade one after another.
 */
export default function HeroSlideshow() {
  const [index, setIndex] = useState(0)

  // Restarting the timer whenever the photo changes also gives a clicked dot a full turn.
  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), SECONDS_PER_PHOTO * 1000)
    return () => window.clearInterval(id)
  }, [index])

  return (
    <div
      role="group"
      aria-label="Photos of our flowers"
      className="relative order-last mt-10 -mb-14 h-72 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:mt-0 lg:mb-0 lg:h-auto lg:w-[45%]"
    >
      <div className="absolute inset-0 overflow-hidden">
        {slides.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={s.alt}
            aria-hidden={i !== index}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            style={{ objectPosition: s.position }}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-[1400ms] ease-in-out motion-reduce:duration-0 ${i === index ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
        {/* Gradient from the hero's blush into the photos: along the top on phones, along the left edge on wide screens. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-blush via-blush/35 via-25% to-transparent to-60% lg:bg-linear-to-r lg:via-blush/40 lg:via-20% lg:to-55%"
        />
      </div>
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-4 z-10 grid size-[84px] place-items-center rounded-full bg-leaf text-center text-[.78rem] leading-[1.15] font-bold tracking-[.06em] text-white uppercase shadow-[0_6px_16px_rgba(31,95,70,.25)] lg:bottom-12 lg:left-0 lg:size-24 lg:-translate-x-1/2"
      >
        Fresh<br />every<br />morning
      </span>
      <div className="absolute right-4 bottom-4 z-10 flex gap-2.5 lg:right-6 lg:bottom-6">
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            aria-label={`Show photo ${i + 1} of ${slides.length}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className={`relative size-3 rounded-full border border-white before:absolute before:-inset-1.5 before:content-[''] ${i === index ? 'bg-white' : 'bg-white/25'}`}
          />
        ))}
      </div>
    </div>
  )
}
