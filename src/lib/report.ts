import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'

type Count = { name: string; views: number }
export type ReportData = {
  range: 'week' | 'month' | 'year'
  preparedBy: string
  /** Twice the period, oldest first, so it can be compared with the one before. */
  daily: { date: string; views: number; contacts: number }[]
  weekday: { key: number; views: number }[]
  hour: { key: number; views: number }[]
  arrangements: { name: string; views: number; contacts: number }[]
  byMonth: { label: string; views: number }[]
  tags: { occasions: Count[]; categories: Count[]; flowerTypes: Count[] }
}

type RGB = [number, number, number]
const MAGENTA: RGB = [179, 32, 95]
const GREEN: RGB = [47, 132, 124]
const INK: RGB = [43, 36, 40]
const GREY: RGB = [112, 104, 109]
const LINE: RGB = [228, 220, 224]
const TINT: RGB = [247, 243, 245]

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const MARGIN = 16
const WIDTH = 210 - MARGIN * 2
const BOTTOM = 297 - 20

// The built-in PDF fonts have no peso sign or emoji.
const clean = (text: string) => text.replace(/₱/g, 'PHP ').replace(/[^\x20-\x7E\u00A0-\u00FF‘’“”–—]/g, '?')
const date = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
const short = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
const hourName = (h: number) => `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`
const share = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : '–')

export function buildReport(data: ReportData, logo: { src: string; ratio: number }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const days = data.daily.length / 2
  const now = data.daily.slice(-days)
  const before = data.daily.slice(0, days)
  const total = (rows: ReportData['daily'], key: 'views' | 'contacts') => rows.reduce((t, r) => t + r[key], 0)
  const views = total(now, 'views')
  const contacts = total(now, 'contacts')
  const rate = (c: number, v: number) => (v ? (c / v) * 100 : 0)
  const title = { week: 'Weekly', month: 'Monthly', year: 'Annual' }[data.range]
  let y = 0

  const text = (value: string, x: number, at: number, size = 10, color: RGB = INK, font = 'helvetica', style = 'normal', align: 'left' | 'right' | 'center' = 'left') => {
    doc.setFont(font, style).setFontSize(size).setTextColor(...color)
    doc.text(clean(value), x, at, { align })
  }
  /** Starts a new page when the next block will not fit. */
  const need = (height: number) => {
    if (y + height > BOTTOM) {
      doc.addPage()
      y = 20
    }
  }
  const heading = (value: string, room = 30) => {
    need(room)
    text(value, MARGIN, y, 14, GREEN, 'times', 'bold')
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(MARGIN, y + 2.5, MARGIN + WIDTH, y + 2.5)
    y += 8
  }
  const table = (head: string[], body: (string | number)[][], numeric: number[]) => {
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN, right: MARGIN, top: 18, bottom: 20 },
      head: [head],
      body: body.map((row) => row.map((cell) => clean(String(cell)))),
      theme: 'plain',
      styles: { font: 'helvetica', fontSize: 9, textColor: INK, cellPadding: 2, lineColor: LINE, lineWidth: { bottom: 0.2 } },
      headStyles: { fillColor: GREEN, textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: TINT },
      didParseCell: (cell) => {
        if (numeric.includes(cell.column.index)) cell.cell.styles.halign = 'right'
      },
    })
    y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10
  }

  // ---------- Letterhead ----------
  const logoWidth = 52
  doc.addImage(logo.src, 'PNG', MARGIN, 10, logoWidth, logoWidth * logo.ratio)
  text(`${title} Performance Report`, 210 - MARGIN, 20, 19, MAGENTA, 'times', 'bold', 'right')
  text(`${date(now[0].date)} to ${date(now[now.length - 1].date)}`, 210 - MARGIN, 27, 10, INK, 'helvetica', 'normal', 'right')
  text(`Generated ${new Date().toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Manila' })}`, 210 - MARGIN, 33, 8.5, GREY, 'helvetica', 'normal', 'right')
  text(`Prepared by ${data.preparedBy}`, 210 - MARGIN, 37.5, 8.5, GREY, 'helvetica', 'normal', 'right')
  y = 13 + logoWidth * logo.ratio
  doc.setFillColor(...GREEN).rect(MARGIN, y, WIDTH, 1.2, 'F')
  doc.setFillColor(...MAGENTA).rect(MARGIN, y + 1.2, WIDTH, 0.4, 'F')
  y += 12

  // ---------- Summary ----------
  heading('Summary')
  const change = (a: number, b: number) => {
    if (!b) return a ? 'No earlier activity to compare' : 'No activity'
    const diff = ((a - b) / b) * 100
    return diff ? `${diff > 0 ? 'Up' : 'Down'} ${Math.abs(diff).toFixed(0)}% on previous ${data.range}` : `Same as previous ${data.range}`
  }
  const beforeViews = total(before, 'views')
  const beforeContacts = total(before, 'contacts')
  const tiles = [
    ['Views', views.toLocaleString('en-PH'), change(views, beforeViews)],
    ['Contact clicks', contacts.toLocaleString('en-PH'), change(contacts, beforeContacts)],
    ['Contact rate', views ? `${rate(contacts, views).toFixed(1)}%` : '–', change(rate(contacts, views), rate(beforeContacts, beforeViews))],
    ['Arrangements listed', String(data.arrangements.length), 'At the time of this report'],
  ]
  const tileWidth = (WIDTH - 9) / 4
  tiles.forEach(([label, value, note], i) => {
    const x = MARGIN + i * (tileWidth + 3)
    doc.setFillColor(...TINT).rect(x, y - 2, tileWidth, 24, 'F')
    doc.setFillColor(...(i % 2 ? GREEN : MAGENTA)).rect(x, y - 2, tileWidth, 1, 'F')
    text(label, x + 3, y + 4, 8.5, GREY)
    text(value, x + 3, y + 13, 18, INK, 'times', 'bold')
    text(note, x + 3, y + 19, 6.5, GREY)
  })
  y += 32

  // ---------- Highlights ----------
  const best = (slots: ReportData['hour']) => slots.reduce((a, b) => (b.views > a.views ? b : a))
  const top = data.arrangements[0]
  const occasion = data.tags.occasions[0]
  const facts: string[] = []
  if (top?.views) facts.push(`Most viewed arrangement: ${top.name}, with ${top.views} ${top.views === 1 ? 'view' : 'views'} and ${top.contacts} contact ${top.contacts === 1 ? 'click' : 'clicks'}.`)
  if (occasion?.views) facts.push(`Most popular occasion: ${occasion.name}.`)
  if (best(data.weekday).views) facts.push(`Busiest day of the week: ${DAYS[best(data.weekday).key - 1]}.`)
  if (best(data.hour).views) facts.push(`Busiest hour: around ${hourName(best(data.hour).key)}, shop time.`)
  if (!facts.length) facts.push('No visitor activity was recorded in this period.')
  heading('Highlights')
  for (const fact of facts) {
    doc.setFont('helvetica', 'normal').setFontSize(10)
    const lines: string[] = doc.splitTextToSize(clean(fact), WIDTH - 6)
    need(lines.length * 5)
    doc.setFillColor(...MAGENTA).circle(MARGIN + 1.3, y - 1.2, 0.8, 'F')
    text(lines.join('\n'), MARGIN + 5, y)
    y += lines.length * 5 + 1
  }
  y += 6

  // ---------- Chart ----------
  // A year is drawn one bar per week, so it stays readable.
  const step = data.range === 'year' ? 7 : 1
  const points = Array.from({ length: Math.ceil(now.length / step) }, (_, i) => {
    const chunk = now.slice(i * step, i * step + step)
    return { label: short(chunk[0].date), views: total(chunk, 'views'), contacts: total(chunk, 'contacts') }
  })
  heading(step === 7 ? 'Weekly activity' : 'Daily activity', 70)
  const max = Math.max(4, Math.ceil(Math.max(...points.map((p) => Math.max(p.views, p.contacts))) / 4) * 4)
  const left = MARGIN + 10
  const plot = 45
  for (let i = 0; i <= 4; i++) {
    const at = y + plot - (plot * i) / 4
    doc.setDrawColor(...LINE).setLineWidth(0.2).line(left, at, MARGIN + WIDTH, at)
    text(String((max * i) / 4), left - 2, at + 1, 7, GREY, 'helvetica', 'normal', 'right')
  }
  const slot = (WIDTH - 10) / points.length
  const every = Math.ceil(points.length / 8)
  points.forEach((p, i) => {
    const x = left + i * slot
    const bar = slot * 0.38
    ;([[p.views, MAGENTA], [p.contacts, GREEN]] as const).forEach(([value, color], n) => {
      const height = (value / max) * plot
      if (height) doc.setFillColor(...color).rect(x + slot * 0.12 + n * bar, y + plot - height, bar, height, 'F')
    })
    if (i % every === 0) text(p.label, x + slot / 2, y + plot + 4, 7, GREY, 'helvetica', 'normal', 'center')
  })
  y += plot + 10
  ;([['Views', MAGENTA], ['Contact clicks', GREEN]] as const).forEach(([label, color], i) => {
    doc.setFillColor(...color).rect(left + i * 25, y - 2.5, 3, 3, 'F')
    text(label, left + i * 25 + 5, y, 8, GREY)
  })
  y += 12

  // ---------- Tables ----------
  heading('Arrangement performance')
  table(
    ['#', 'Arrangement', 'Views', 'Contact clicks', 'Contact rate'],
    data.arrangements.map((a, i) => [i + 1, a.name, a.views, a.contacts, share(a.contacts, a.views)]),
    [2, 3, 4],
  )
  for (const [name, rows] of [['Occasion', data.tags.occasions], ['Category', data.tags.categories], ['Flower type', data.tags.flowerTypes]] as const) {
    if (!rows.length) continue
    // An arrangement can carry several tags, so shares are of all tagged views.
    const sum = rows.reduce((t, r) => t + r.views, 0)
    heading(`Interest by ${name.toLowerCase()}`)
    table([name, 'Views', 'Share'], rows.map((r) => [r.name, r.views, share(r.views, sum)]), [1, 2])
  }
  heading('Views by month, last 12 months', 100)
  table(['Month', 'Views'], data.byMonth.map((m) => [m.label, m.views]), [1])

  need(12)
  text('Views count each time an arrangement is opened. Contact clicks count visitors who asked how to order.', MARGIN, y, 8, GREY)
  text('Period totals may include visits to arrangements that have since been archived.', MARGIN, y + 4, 8, GREY)

  // ---------- Footers ----------
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(MARGIN, 284, MARGIN + WIDTH, 284)
    text("Sheila May's Blossoms Flower & Gift Shop", MARGIN, 289, 8, GREY)
    text('Confidential', 105, 289, 8, GREY, 'helvetica', 'normal', 'center')
    text(`Page ${page} of ${pages}`, 210 - MARGIN, 289, 8, GREY, 'helvetica', 'normal', 'right')
  }

  return { doc, fileName: `Sheila-Mays-${title.toLowerCase()}-report-${now[now.length - 1].date}.pdf` }
}
