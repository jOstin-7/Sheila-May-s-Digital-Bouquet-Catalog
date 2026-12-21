// A decorative leaf. Purely visual, so it is hidden from screen readers and ignores the mouse.
// Place it with absolute-position utilities; rotate and size it with the className.

export default function Leaf({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`pointer-events-none absolute select-none ${className}`}
    >
      <path d="M8 56C6 30 22 8 56 6c2 30-14 50-48 50Z" fill="currentColor" />
      <path d="M8 56C22 40 34 28 50 12" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
