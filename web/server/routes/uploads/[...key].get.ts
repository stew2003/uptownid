// Serves uploaded files from local disk in development. In production files live
// in the S3 bucket and are linked directly via NUXT_PUBLIC_ASSET_BASE_URL.
const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }

export default defineEventHandler(async (event) => {
  const key = getRouterParam(event, 'key') ?? ''
  const data = await readLocalUpload(decodeURIComponent(key))
  if (!data) throw createError({ statusCode: 404, message: 'Not found' })

  setHeader(event, 'Content-Type', TYPES[key.split('.').pop()?.toLowerCase() ?? ''] ?? 'application/octet-stream')
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  setHeader(event, 'X-Content-Type-Options', 'nosniff')
  return data
})
