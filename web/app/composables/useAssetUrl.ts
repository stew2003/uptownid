import { assetUrl } from '~~/shared/assets'

/** Turns a stored file key into a URL the browser can load. */
export function useAssetUrl() {
  const config = useRuntimeConfig()
  return (key: string | null | undefined) => assetUrl(key, config.public.assetBaseUrl, config.app.baseURL)
}

/** URL of the server-rendered PNG for a design. */
export function designImageUrl(shoeId: number, encoded: string, download = false) {
  const base = useRuntimeConfig().app.baseURL
  return `${base}api/designs/${shoeId}/${encoded}.png${download ? '?download' : ''}`
}
