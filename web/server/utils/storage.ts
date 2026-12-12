import { randomUUID } from 'node:crypto'
import {
  createLocalStorage,
  createS3Storage,
  readLocalUpload as readLocal,
  type Storage
} from '../lib/storage-drivers'

/**
 * File storage for uploads and rendered designs.
 * - Production: any S3-compatible bucket (Backblaze B2, Cloudflare R2, ...), objects publicly readable.
 * - Development: files on local disk, served by server/routes/uploads/[...key].get.ts.
 */
let instance: Storage | undefined

export function useStorageBucket(): Storage {
  if (!instance) {
    const { s3 } = useRuntimeConfig()
    instance = s3.endpoint ? createS3Storage(s3) : createLocalStorage()
  }
  return instance
}

export const readLocalUpload = readLocal

const IMAGE_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp'
}
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024 // stays under Vercel's 4.5 MB request limit

type H3Event = Parameters<typeof readMultipartFormData>[0]

export interface UploadedFile {
  data: Buffer
  type: string
}

/**
 * Read a multipart form: text fields plus an optional image in the "file" field.
 * Pass `requireFile` when the image is mandatory.
 */
export async function readForm(event: H3Event, { requireFile = false } = {}) {
  const form = (await readMultipartFormData(event)) ?? []
  const fields = Object.fromEntries(
    form.filter((f) => !f.filename && f.name).map((f) => [f.name!, f.data.toString('utf8')])
  )
  const part = form.find((f) => f.name === 'file' && f.filename)

  let file: UploadedFile | null = null
  if (part) {
    const type = part.type ?? ''
    if (!(type in IMAGE_TYPES)) {
      throw createError({ statusCode: 415, message: `Unsupported file type: ${type || 'unknown'} (use PNG, JPEG or WebP)` })
    }
    if (part.data.length > MAX_UPLOAD_BYTES) {
      throw createError({ statusCode: 413, message: 'File is larger than 4 MB' })
    }
    file = { data: part.data, type }
  } else if (requireFile) {
    throw createError({ statusCode: 400, message: 'An image is required' })
  }
  return { fields, file }
}

/** Store an uploaded image under `folder` with a fresh unique key. */
export function storeImage(file: UploadedFile, folder: string): Promise<string> {
  return storeBytes(folder, file.data, file.type)
}

export async function storeBytes(folder: string, data: Uint8Array, type: string): Promise<string> {
  const ext = IMAGE_TYPES[type] ?? 'bin'
  const key = `${folder}/${randomUUID()}.${ext}`
  await useStorageBucket().put(key, data, type)
  return key
}

/** Delete stored files, ignoring failures (a stray file is better than a failed request). */
export async function deleteStored(...keys: (string | null | undefined)[]) {
  await Promise.all(
    keys.filter((k): k is string => !!k).map((k) => useStorageBucket().delete(k).catch(() => {}))
  )
}
