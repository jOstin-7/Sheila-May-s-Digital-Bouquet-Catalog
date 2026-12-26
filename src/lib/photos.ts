import { api } from './api.ts'

/** Shrinks a photo in the browser. Vercel rejects requests over 4.5 MB. GIFs are left as they are. */
async function shrink(file: File): Promise<File> {
  if (file.type === 'image/gif') return file
  const image = await createImageBitmap(file).catch(() => null)
  if (!image) return file
  const scale = Math.min(1, 1600 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/webp', 0.85))
  if (!blob || blob.size >= file.size) return file
  return new File([blob], file.name, { type: blob.type })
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
