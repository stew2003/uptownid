// Storage drivers with no Nuxt dependencies, so scripts (e.g. the seed) can use them too.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, normalize } from 'node:path'
import { AwsClient } from 'aws4fetch'

export interface Storage {
  put(key: string, body: Uint8Array, contentType: string): Promise<void>
  delete(key: string): Promise<void>
}

export interface S3Config {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
}

export const LOCAL_UPLOAD_ROOT = join(process.cwd(), '.data', 'uploads')

/** Resolve a key inside the local upload folder, refusing anything that escapes it. */
export function localUploadPath(key: string): string | null {
  const resolved = normalize(join(LOCAL_UPLOAD_ROOT, key))
  return resolved.startsWith(LOCAL_UPLOAD_ROOT + '/') ? resolved : null
}

export async function readLocalUpload(key: string): Promise<Buffer | null> {
  const file = localUploadPath(key)
  if (!file) return null
  try {
    return await readFile(file)
  } catch {
    return null
  }
}

export function createLocalStorage(): Storage {
  return {
    async put(key, body) {
      const file = localUploadPath(key)
      if (!file) throw new Error(`Invalid file key: ${key}`)
      await mkdir(dirname(file), { recursive: true })
      await writeFile(file, body)
    },
    async delete(key) {
      const file = localUploadPath(key)
      if (file) await rm(file, { force: true })
    }
  }
}

export function createS3Storage(cfg: S3Config): Storage {
  const aws = new AwsClient({
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
    region: cfg.region || 'auto',
    service: 's3'
  })
  const endpoint = (cfg.endpoint.startsWith('http') ? cfg.endpoint : `https://${cfg.endpoint}`).replace(/\/$/, '')
  const url = (key: string) =>
    `${endpoint}/${cfg.bucket}/${key.split('/').map(encodeURIComponent).join('/')}`

  return {
    async put(key, body, contentType) {
      const res = await aws.fetch(url(key), {
        method: 'PUT',
        body: body as Uint8Array<ArrayBuffer>,
        headers: {
          'Content-Type': contentType,
          // keys are unique per upload, so files never change
          'Cache-Control': 'public, max-age=31536000, immutable'
        }
      })
      if (!res.ok) throw new Error(`Upload failed (${res.status}): ${await res.text()}`)
    },
    async delete(key) {
      const res = await aws.fetch(url(key), { method: 'DELETE' })
      if (!res.ok && res.status !== 404) throw new Error(`Delete failed (${res.status})`)
    }
  }
}
