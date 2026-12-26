import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { del, put } from '@vercel/blob'
import { HttpError } from './util.js'

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads')
// Vercel has no lasting disk, so photos go to Vercel Blob there. Elsewhere they stay in UPLOAD_DIR.
const USE_BLOB = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)
if (!USE_BLOB && !process.env.VERCEL) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }

const newName = (file) => `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype]}`

export const upload = multer({
  storage: USE_BLOB
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination: UPLOAD_DIR,
        filename: (_req, file, cb) => cb(null, newName(file)),
      }),
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Photos must be JPG, PNG, WebP or GIF images.')),
})

/** True when the file's first bytes really are an image (the browser's mime type can be faked). */
export function looksLikeImage(file) {
  let head = file.buffer
  if (!head) {
    head = Buffer.alloc(12)
    const fd = fs.openSync(file.path, 'r')
    fs.readSync(fd, head, 0, 12, 0)
    fs.closeSync(fd)
  }
  const ascii = (a, b) => head.toString('latin1', a, b)
  return (
    (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) || // jpeg
    ascii(1, 4) === 'PNG' ||
    ascii(0, 3) === 'GIF' ||
    (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP')
  )
}

/** Keeps one checked photo and returns the address to store in the database. */
export async function savePhoto(file) {
  if (!USE_BLOB) return `/uploads/${file.filename}`
  const blob = await put(`uploads/${newName(file)}`, file.buffer, { access: 'public', contentType: file.mimetype })
  return blob.url
}

/** Removes a stored photo. A failure is logged and never fails the request. */
export async function removeUploadedFile(imageSource) {
  try {
    if (imageSource?.startsWith('/uploads/')) await fs.promises.rm(path.join(UPLOAD_DIR, path.basename(imageSource)), { force: true })
    else if (USE_BLOB && imageSource?.includes('.blob.vercel-storage.com/')) await del(imageSource)
  } catch (err) {
    console.error('Could not remove photo:', err.message)
  }
}
