type Fields = Record<string, string | number | boolean | null | undefined>

/** Small helpers shared by the admin pages: multipart uploads and toast-wrapped actions. */
export function useAdmin() {
  const toast = useToast()

  function form(fields: Fields, file?: File | null) {
    const data = new FormData()
    for (const [key, value] of Object.entries(fields)) {
      if (value != null) data.append(key, String(value))
    }
    if (file) data.append('file', file)
    return data
  }

  /** Run an action, toast its result, and report whether it worked. */
  async function run(action: () => Promise<unknown>, success?: string): Promise<boolean> {
    try {
      await action()
      if (success) toast.show(success, 'success')
      return true
    } catch (err) {
      if ((err as { statusCode?: number }).statusCode === 401) {
        await navigateTo('/login')
        return false
      }
      toast.error(err)
      return false
    }
  }

  return { form, run }
}

/** Dollars in an input <-> cents in the API. */
export const toCents = (dollars: number | string) => Math.round(Number(dollars) * 100)
export const toDollars = (cents: number) => cents / 100

/** Swap an item with its neighbour and return the new id order. */
export function moved<T extends { id: number }>(list: T[], index: number, by: -1 | 1): number[] | null {
  const to = index + by
  if (to < 0 || to >= list.length) return null
  const ids = list.map((x) => x.id)
  ;[ids[index], ids[to]] = [ids[to]!, ids[index]!]
  return ids
}
