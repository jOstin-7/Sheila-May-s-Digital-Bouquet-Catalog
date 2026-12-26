/** Loading placeholders. They copy the shape of the real content so the page does not jump when data arrives. */

const bar = 'rounded bg-[#efe3e9] motion-safe:animate-pulse'

/** A blooming flower that gently spins. Used for whole-page waits. */
export function BloomLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 text-stone">
      <svg viewBox="0 0 64 64" className="size-14 motion-safe:animate-[spin_3s_linear_infinite]" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="32" cy="17" rx="9" ry="14" fill="#b3205f" opacity=".85" transform={`rotate(${r} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="6.5" fill="#f6d3e3" />
      </svg>
      <span className="text-[.9rem]">{label}…</span>
    </div>
  )
}

/** Full-screen version, for the staff sign-in check and lazy-loaded pages. */
export function PageLoader({ label }: { label?: string }) {
  return <div className="grid min-h-[60vh] place-items-center"><BloomLoader label={label} /></div>
}

export function ProductCardSkeleton() {
  return (
    <div className="mx-auto w-[95%] min-w-0 sm:w-full rounded-xl border border-line bg-white p-2 sm:p-3" aria-hidden="true">
      <div className={`aspect-[4/5] w-full rounded-xs ${bar}`} />
      <div className={`mt-2 h-4 w-4/5 sm:mt-2.5 sm:h-5 ${bar}`} />
      <div className={`mt-2 h-4 w-1/3 ${bar}`} />
      <div className={`mt-2 h-3 w-1/4 ${bar}`} />
    </div>
  )
}

export function ProductGridSkeleton({ count = 8, className }: { count?: number; className: string }) {
  return (
    <div className={className} role="status" aria-label="Loading arrangements">
      {Array.from({ length: count }, (_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div className="wrap py-10" role="status" aria-label="Loading arrangement">
      <div className={`mb-4 size-10 rounded-full ${bar}`} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className={`aspect-square w-full rounded-xs ${bar}`} />
          <div className="mt-2.5 grid grid-cols-4 gap-2.5">
            {[0, 1, 2, 3].map((i) => <div key={i} className={`aspect-square rounded-xs ${bar}`} />)}
          </div>
        </div>
        <div className="space-y-4">
          <div className={`h-9 w-3/4 ${bar}`} />
          <div className={`h-7 w-1/4 ${bar}`} />
          <div className={`h-4 w-full ${bar}`} />
          <div className={`h-4 w-11/12 ${bar}`} />
          <div className={`h-4 w-2/3 ${bar}`} />
          <div className={`mt-6 h-12 w-48 rounded-full ${bar}`} />
        </div>
      </div>
    </div>
  )
}

/** Generic list/table placeholder for staff pages. */
export function RowsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      <div className={`h-8 w-1/3 ${bar}`} />
      {Array.from({ length: rows }, (_, i) => <div key={i} className={`h-12 w-full ${bar}`} />)}
    </div>
  )
}
