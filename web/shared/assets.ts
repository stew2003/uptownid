/** Public URL for a stored file key. Uses the bucket's public URL if set, else the app's /uploads route. */
export function assetUrl(key: string | null | undefined, assetBaseUrl: string, appBaseUrl: string): string {
  if (!key) return ''
  if (/^https?:\/\//.test(key)) return key
  const base = assetBaseUrl || `${appBaseUrl.replace(/\/$/, '')}/uploads`
  return `${base.replace(/\/$/, '')}/${key.split('/').map(encodeURIComponent).join('/')}`
}
