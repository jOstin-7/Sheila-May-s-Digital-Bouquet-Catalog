import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { HttpError } from './util.js'

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads')
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' }

export const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Photos must be JPG, PNG, WebP or GIF images.')),
})

/** True when the file's first bytes really are an image (the browser's mime type can be faked). */
export function looksLikeImage(file) {
  const fd = fs.openSync(file.path, 'r')
  const head = Buffer.alloc(12)
  fs.readSync(fd, head, 0, 12, 0)
  fs.closeSync(fd)
  const ascii = (a, b) => head.toString('latin1', a, b)
  return (
    (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) || // jpeg
    ascii(1, 4) === 'PNG' ||
    ascii(0, 3) === 'GIF' ||
    (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP')
  )
}

export function removeUploadedFile(imageSource) {
  if (!imageSource?.startsWith('/uploads/')) return
  const file = path.join(UPLOAD_DIR, path.basename(imageSource))
  fs.rm(file, { force: true }, () => {})
}
