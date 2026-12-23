import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export type ConfirmOptions = {
  title: string
  message?: string
  confirmLabel?: string
  /** Red button, for deleting things. */
  danger?: boolean
}

function ConfirmDialog({ options, onAnswer }: { options: ConfirmOptions; onAnswer: (ok: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault() // Escape counts as "Cancel"
        onAnswer(false)
      }}
      onClick={(e) => e.target === e.currentTarget && onAnswer(false)}
      className="m-auto w-[min(92vw,440px)] rounded-2xl border border-magenta/25 bg-white p-0 shadow-[0_18px_50px_rgba(138,22,72,.25)] backdrop:bg-black/50"
    >
      <div className="grid gap-3 p-6">
        <h2 id="confirm-title" className="m-0">{options.title}</h2>
        {options.message && <p className="m-0 text-stone">{options.message}</p>}
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          <button type="button" autoFocus className="btn btn-ghost" onClick={() => onAnswer(false)}>Cancel</button>
          <button type="button" className={options.danger ? 'btn btn-danger' : 'btn'} onClick={() => onAnswer(true)}>
            {options.confirmLabel ?? 'Confirm'}
          </button>
        </div>
      </div>
    </dialog>
  )
}

/**
 * Asks "are you sure?" in a pop-up instead of the browser's plain box.
 *   const [ask, confirmDialog] = useConfirm()
 *   if (!(await ask({ title: 'Delete it?', danger: true }))) return
 * Put {confirmDialog} anywhere in the page's JSX.
 */
export function useConfirm(): readonly [(options: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const [pending, setPending] = useState<{ options: ConfirmOptions; resolve: (ok: boolean) => void } | null>(null)
  const ask = useCallback(
    (options: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ options, resolve })),
    [],
  )
  const dialog = pending ? (
    <ConfirmDialog
      options={pending.options}
      onAnswer={(ok) => {
        pending.resolve(ok)
        setPending(null)
      }}
    />
  ) : null
  return [ask, dialog] as const
}
