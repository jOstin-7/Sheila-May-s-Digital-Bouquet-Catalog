import type { ReactNode } from 'react'
import FlowerIcon from './FlowerIcon.tsx'

/** The small label that sits half over the top edge of a panel, like the "Categories" label. The panel needs "relative". */
export default function PanelTag({ children }: { children: ReactNode }) {
  return (
    <h2 className="panel-tag">
      <FlowerIcon className="size-3.5 shrink-0" />
      {children}
    </h2>
  )
}
