import type { ReactNode } from 'react'
import FlowerIcon from './FlowerIcon.tsx'

/** The small label that sits half over the top edge of a panel, like the "Categories" label. The panel needs "relative". */
export default function PanelTag({ children, green = false }: { children: ReactNode; green?: boolean }) {
  return (
    <h2 className={green ? 'panel-tag tag-green' : 'panel-tag'}>
      <FlowerIcon color={green ? '#ffffff' : undefined} className="size-3.5 shrink-0" />
      {children}
    </h2>
  )
}
