// Decorative flowers, petals and small circles that drift across the hero as if blown by the wind.
// Pure CSS animation (see the drift and sway keyframes in index.css). Hidden for people
// who prefer reduced motion. Values are fixed so the pattern is the same on every load.

type Particle = {
  kind: 'flower' | 'petal' | 'dot'
  top: number // vertical start, % of the hero height
  size: number // px
  drift: number // seconds to cross the screen
  delay: number // negative, so particles are already mid-flight on load
  sway: number // seconds for one up-and-down, spinning cycle
  color: string // Tailwind class: a background for petals and dots, a text color for flowers
  extra?: boolean // hidden on small screens to keep phones light
}

const particles: Particle[] = [
  { kind: 'petal', top: 6, size: 18, drift: 26, delay: -4, sway: 7, color: 'bg-[#F6C9DC]' },
  { kind: 'dot', top: 14, size: 7, drift: 32, delay: -19, sway: 9, color: 'bg-white/80' },
  { kind: 'petal', top: 22, size: 14, drift: 22, delay: -11, sway: 6, color: 'bg-[#E88DB0]' },
  { kind: 'dot', top: 30, size: 5, drift: 28, delay: -2, sway: 8, color: 'bg-magenta/30' },
  { kind: 'petal', top: 38, size: 20, drift: 30, delay: -23, sway: 8, color: 'bg-magenta/30' },
  { kind: 'dot', top: 46, size: 9, drift: 36, delay: -14, sway: 10, color: 'bg-leaf/25', extra: true },
  { kind: 'petal', top: 54, size: 16, drift: 24, delay: -7, sway: 7, color: 'bg-white/80' },
  { kind: 'dot', top: 62, size: 6, drift: 27, delay: -21, sway: 6, color: 'bg-[#E88DB0]' },
  { kind: 'petal', top: 70, size: 22, drift: 34, delay: -16, sway: 9, color: 'bg-[#F6C9DC]', extra: true },
  { kind: 'dot', top: 78, size: 8, drift: 29, delay: -9, sway: 8, color: 'bg-white/80', extra: true },
  { kind: 'petal', top: 86, size: 13, drift: 23, delay: -1, sway: 6, color: 'bg-leaf/25', extra: true },
  { kind: 'petal', top: 12, size: 12, drift: 38, delay: -30, sway: 10, color: 'bg-[#E88DB0]', extra: true },
  { kind: 'dot', top: 90, size: 5, drift: 33, delay: -26, sway: 7, color: 'bg-magenta/30', extra: true },
  { kind: 'petal', top: 48, size: 15, drift: 31, delay: -12, sway: 9, color: 'bg-white/80', extra: true },
  { kind: 'flower', top: 10, size: 30, drift: 34, delay: -8, sway: 9, color: 'text-[#F6C9DC]' },
  { kind: 'flower', top: 26, size: 24, drift: 40, delay: -27, sway: 11, color: 'text-white' },
  { kind: 'flower', top: 42, size: 34, drift: 38, delay: -15, sway: 10, color: 'text-[#E88DB0]' },
  { kind: 'flower', top: 58, size: 22, drift: 30, delay: -3, sway: 8, color: 'text-[#F6C9DC]' },
  { kind: 'flower', top: 74, size: 28, drift: 36, delay: -22, sway: 10, color: 'text-white' },
  { kind: 'flower', top: 92, size: 26, drift: 42, delay: -33, sway: 12, color: 'text-[#E88DB0]', extra: true },
  { kind: 'flower', top: 34, size: 20, drift: 44, delay: -37, sway: 9, color: 'text-magenta/40', extra: true },
  { kind: 'flower', top: 66, size: 32, drift: 39, delay: -18, sway: 11, color: 'text-[#F6C9DC]', extra: true },
]

function Blossom({ size, color, sway, delay }: { size: number; color: string; sway: number; delay: number }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      className={`block animate-sway ${color}`}
      style={{ animationDuration: `${sway}s`, animationDelay: `${delay / 2}s` }}
    >
      <g fill="currentColor">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="20" cy="11" rx="6.5" ry="10" transform={`rotate(${a} 20 20)`} />
        ))}
      </g>
      <circle cx="20" cy="20" r="4" fill="#F4C542" />
    </svg>
  )
}

export default function FloatingPetals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {particles.map((p, i) => (
        <span
          key={i}
          className={`absolute left-0 animate-drift ${p.extra ? 'max-md:hidden' : ''}`}
          style={{ top: `${p.top}%`, animationDuration: `${p.drift}s`, animationDelay: `${p.delay}s` }}
        >
          {p.kind === 'flower' ? (
            <Blossom size={p.size} color={p.color} sway={p.sway} delay={p.delay} />
          ) : (
            <span
              className={`block animate-sway ${p.color} ${p.kind === 'petal' ? 'rounded-[0_100%_0_100%]' : 'rounded-full'}`}
              style={{
                width: p.size,
                height: p.kind === 'petal' ? p.size * 1.4 : p.size,
                animationDuration: `${p.sway}s`,
                animationDelay: `${p.delay / 2}s`,
              }}
            />
          )}
        </span>
      ))}
    </div>
  )
}
