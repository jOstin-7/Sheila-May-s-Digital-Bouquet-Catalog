// A small five-petal flower. Decorative, so it is hidden from screen readers.

const petals: [number, number][] = [[12, 5.5], [18.18, 9.99], [15.82, 17.26], [8.18, 17.26], [5.82, 9.99]]

export default function FlowerIcon({ color = '#ef8fb6', className = '' }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {petals.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.2" fill={color} />)}
      <circle cx="12" cy="12" r="2.8" fill="#f6c453" />
    </svg>
  )
}
