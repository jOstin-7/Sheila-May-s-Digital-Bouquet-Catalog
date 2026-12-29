import type { OccasionLook } from '../lib/occasion-looks.ts'

// Where the decorations sit. Calm looks use only the first few. Some hide on phones so the words stay clear.
const spots = [
  'right-[5%] top-[14%] size-14 rotate-12',
  'right-[18%] bottom-[10%] size-9 -rotate-12 max-sm:hidden',
  'right-[32%] top-[20%] size-6 rotate-45 max-sm:hidden',
  'right-[9%] bottom-[36%] size-7 max-sm:hidden',
  'right-[26%] bottom-[22%] size-5 -rotate-6 max-sm:hidden',
  'right-[42%] top-[10%] size-7 rotate-[24deg] max-sm:hidden',
  'right-[1%] bottom-[8%] size-10 -rotate-[20deg]',
]

/** The top of the catalog when one special occasion is picked: its own colors, decorations and a short welcome. */
export default function OccasionBanner({ name, look }: { name: string; look: OccasionLook }) {
  const shown = look.calm ? spots.slice(0, 3) : spots
  return (
    <section className={`relative mb-5 overflow-hidden rounded-2xl px-5 py-8 sm:px-10 sm:py-12 ${look.band}`}>
      {shown.map((spot, i) => (
        <svg
          key={spot}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          style={{ animationDelay: `${i * -1.3}s` }}
          className={`pointer-events-none absolute ${spot} ${look.decor} ${look.calm ? '' : 'animate-sway motion-reduce:animate-none'}`}
        >
          <path d={look.shape} />
        </svg>
      ))}
      <div className="relative z-10 max-w-[36rem]">
        <p className={`mb-2 text-[.8rem] font-bold tracking-[.16em] uppercase ${look.eyebrow}`}>Special occasion</p>
        <h1 className={`m-0 mb-3 font-serif text-[length:clamp(2rem,4.5vw,3.4rem)] leading-[1.05] font-normal tracking-[-.01em] ${look.title}`}>{name}</h1>
        <p className={`m-0 text-[length:clamp(1rem,1.2vw,1.2rem)] ${look.text}`}>{look.tagline}</p>
      </div>
    </section>
  )
}
