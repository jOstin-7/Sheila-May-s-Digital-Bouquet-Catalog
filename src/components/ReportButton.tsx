import { useState } from 'react'
import { api, errorMessage } from '../lib/api.ts'
import type { Period } from '../lib/periods.ts'
import type { ReportData } from '../lib/report.ts'
import { useStaff } from '../lib/staff-context.ts'

/** The logo as a data address, scaled down so the PDF stays small. */
async function loadLogo() {
  const img = new Image()
  img.src = '/logo.png'
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = Math.round((600 * img.naturalHeight) / img.naturalWidth)
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  return { src: canvas.toDataURL('image/png'), ratio: canvas.height / canvas.width }
}

/** Downloads a PDF report for the chosen period. Only an admin sees it (the server refuses others too). */
export default function ReportButton({ period }: { period: Period }) {
  const staff = useStaff()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (staff?.role !== 'admin') return null

  async function generate() {
    setBusy(true)
    setError('')
    try {
      // The PDF library is only downloaded when a report is asked for.
      const [data, logo, { buildReport }] = await Promise.all([
        api.get<ReportData>(`/admin/report?range=${period.id}`),
        loadLogo(),
        import('../lib/report.ts'),
      ])
      const { doc, fileName } = buildReport(data, logo)
      doc.save(fileName)
    } catch (err) {
      setError(errorMessage(err))
    }
    setBusy(false)
  }

  return (
    <>
      <button type="button" className="btn btn-leaf" disabled={busy} onClick={generate}>
        {busy ? 'Preparing report…' : 'Download report (PDF)'}
      </button>
      {error && <span role="alert" className="text-[.9rem] text-[#b42318]">{error}</span>}
    </>
  )
}
