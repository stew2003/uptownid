import { assetUrl } from '../../shared/assets'

/** Absolute URL of a stored file, for server-side fetching (e.g. rendering). */
export function absoluteAssetUrl(event: Parameters<typeof getRequestURL>[0], key: string): string {
  const config = useRuntimeConfig()
  const url = assetUrl(key, config.public.assetBaseUrl, config.app.baseURL)
  return url.startsWith('http') ? url : new URL(url, getRequestURL(event).origin).href
}

/** Load a stored file's bytes: straight from disk in local mode, over HTTP otherwise. */
export async function loadAsset(event: Parameters<typeof getRequestURL>[0], key: string): Promise<Buffer> {
  if (!useRuntimeConfig().s3.endpoint) {
    const local = await readLocalUpload(key)
    if (local) return local
  }
  const res = await fetch(absoluteAssetUrl(event, key))
  if (!res.ok) throw createError({ statusCode: 502, message: `Could not load ${key}` })
  return Buffer.from(await res.arrayBuffer())
}
