import { api } from './api.ts'

const MAX_EDGE = 1600 // pixels on the longer side: enough for full screen and for zooming
const QUALITIES = [0.6, 0.68, 0.76, 0.84] // tried from smallest file to largest
const SAME_LOOK = 0.975 // how alike the result must be to the original, where 1 is identical

const encode = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality))

/** Brightness of every pixel. */
function grey(source: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(source, 0, 0)
  const { data } = context.getImageData(0, 0, width, height)
  const out = new Float32Array(width * height)
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]
  return out
}

/** Structural similarity (SSIM) of two pictures, averaged over 8×8 squares. */
function similarity(a: Float32Array, b: Float32Array, width: number, height: number) {
  let total = 0
  let squares = 0
  for (let y = 0; y + 8 <= height; y += 8) {
    for (let x = 0; x + 8 <= width; x += 8) {
      let sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0
      for (let j = y; j < y + 8; j++) {
        for (let i = j * width + x; i < j * width + x + 8; i++) {
          sa += a[i]
          sb += b[i]
          saa += a[i] * a[i]
          sbb += b[i] * b[i]
          sab += a[i] * b[i]
        }
      }
      const ma = sa / 64, mb = sb / 64
      const va = saa / 64 - ma * ma, vb = sbb / 64 - mb * mb, cov = sab / 64 - ma * mb
      total += ((2 * ma * mb + 6.5) * (2 * cov + 58.5)) / ((ma * ma + mb * mb + 6.5) * (va + vb + 58.5))
      squares++
    }
  }
  return squares ? total / squares : 1
}

/**
 * Makes a photo as small as it can be without a visible difference, before it is uploaded.
 * That saves storage, and Vercel rejects requests over 4.5 MB. GIFs are left as they are.
 */
export async function shrink(file: File): Promise<File> {
  if (file.type === 'image/gif') return file
  const image = await createImageBitmap(file).catch(() => null)
  if (!image) return file
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')
  if (!context) return file
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()

  // Some browsers (Safari) cannot write WebP and hand back a PNG instead. Use JPEG there.
  const type = (await encode(canvas, 'image/webp', 0.8))?.type === 'image/webp' ? 'image/webp' : 'image/jpeg'
  if (type === 'image/jpeg') {
    // JPEG has no see-through parts, so put white behind them instead of black.
    context.globalCompositeOperation = 'destination-over'
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }

  const { width, height } = canvas
  const original = grey(canvas, width, height)
  let blob: Blob | null = null
  for (const quality of QUALITIES) {
    blob = await encode(canvas, type, quality)
    if (!blob || quality === QUALITIES[QUALITIES.length - 1]) break
    const copy = await createImageBitmap(blob)
    const alike = similarity(original, grey(copy, width, height), width, height)
    copy.close()
    if (alike >= SAME_LOOK) break
  }
  if (!blob || blob.size >= file.size) return file
  const name = file.name.replace(/\.[^.]*$/, '') + (type === 'image/webp' ? '.webp' : '.jpg')
  return new File([blob], name, { type })
}

/** Sends photos one per request and returns the last reply. */
export async function postPhotos<T>(path: string, files: File[]): Promise<T> {
  let reply!: T
  for (const file of files) {
    const data = new FormData()
    data.append('photos', await shrink(file))
    reply = await api.post<T>(path, data)
  }
  return reply
}
