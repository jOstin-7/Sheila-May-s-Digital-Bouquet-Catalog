import { useEffect, useRef, useState } from 'react'

const pill =
  'cursor-pointer rounded-full border border-leaf-dark px-3.5 py-1 text-center whitespace-nowrap text-[.85rem] font-bold text-leaf-dark transition-colors duration-200 hover:bg-leaf-tint'

/** Opens the arrangement's public page in a new tab, so staff can see what customers see. */
export default function PageLinkButton({ id }: { id: number }) {
  return (
    <a href={`/catalog/${id}`} target="_blank" rel="noopener noreferrer" className={pill}>
      Link to page
    </a>
  )
}

/** Copies the address of the arrangement's public page, ready to paste into Messenger or a post. */
export function CopyLinkButton({ id }: { id: number }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    const url = `${window.location.origin}/catalog/${id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Copying is blocked on some connections, so show the address to copy by hand.
      window.prompt('Copy this link', url)
    }
  }

  return (
    <button type="button" onClick={copy} className={pill} aria-live="polite">
      {copied ? 'Link copied' : 'Copy link'}
    </button>
  )
}
