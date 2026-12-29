type Props = { label: string; value: string; onChange: (v: string) => void; onSave: () => void; onCancel: () => void }

/** The small in-place box for renaming a filter choice. */
export default function RenameForm({ label, value, onChange, onSave, onCancel }: Props) {
  return (
    <form
      className="flex w-full min-w-0 items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault()
        onSave()
      }}
    >
      <input type="text" autoFocus required maxLength={60} className="min-w-0 flex-1 !px-2 !py-0.5 text-[.85rem]" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && onCancel()} />
      <button type="submit" className="cursor-pointer text-[.8rem] font-bold text-leaf-dark hover:underline">Save</button>
      <button type="button" className="cursor-pointer text-[.8rem] text-stone hover:underline" onClick={onCancel}>Cancel</button>
    </form>
  )
}
