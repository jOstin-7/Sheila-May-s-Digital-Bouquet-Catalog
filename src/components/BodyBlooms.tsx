// Flowers that bloom and fold back in the background of every page.
// Fixed to the screen and placed behind all content, so they only show where the
// page background is bare. Purely decorative, hence aria-hidden and no mouse events.

type Bloom = {
  top: string
  side: 'left' | 'right'
  offset: string
  size: number // px
  delay: number // seconds; negative, so each flower starts at a different point
  color: string
  extra?: boolean // hidden on small screens
}

const blooms: Bloom[] = [
  { top: '12%', side: 'left', offset: '2%', size: 44, delay: 0, color: '#ef8fb6' },
  { top: '30%', side: 'right', offset: '2.5%', size: 36, delay: -1.5, color: '#c25b9a' },
  { top: '58%', side: 'left', offset: '3%', size: 32, delay: -3, color: '#f6a6c6', extra: true },
  { top: '72%', side: 'right', offset: '3%', size: 46, delay: -4.5, color: '#e0679a' },
  { top: '88%', side: 'left', offset: '8%', size: 28, delay: -6, color: '#c25b9a', extra: true },
  { top: '6%', side: 'right', offset: '9%', size: 28, delay: -2.2, color: '#f6a6c6', extra: true },
  { top: '46%', side: 'right', offset: '12%', size: 24, delay: -5.2, color: '#ef8fb6', extra: true },
]

const petals: [number, number][] = [[12, 5.5], [18.18, 9.99], [15.82, 17.26], [8.18, 17.26], [5.82, 9.99]]

export default function BodyBlooms() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {blooms.map((b, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`body-bloom absolute ${b.extra ? 'hidden md:block' : ''}`}
          style={{ top: b.top, [b.side]: b.offset, width: b.size, height: b.size, animationDelay: `${b.delay}s` }}
        >
          {petals.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.2" fill={b.color} />)}
          <circle cx="12" cy="12" r="2.8" fill="#f6c453" />
        </svg>
      ))}
    </div>
  )
}
