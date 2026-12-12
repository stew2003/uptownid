export interface Toast {
  id: number
  message: string
  tone: 'info' | 'success' | 'error'
}

let nextId = 1

export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function show(message: string, tone: Toast['tone'] = 'info') {
    const id = nextId++
    toasts.value = [...toasts.value, { id, message, tone }]
    setTimeout(() => dismiss(id), 4000)
  }
  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }
  /** Show the message from a failed $fetch call. */
  function error(err: unknown, fallback = 'Something went wrong') {
    const e = err as { data?: { message?: string }, message?: string }
    show(e?.data?.message || e?.message || fallback, 'error')
  }

  return { toasts, show, dismiss, error }
}
