import type { z } from 'zod'

/**
 * Wrap a zod schema for h3's readValidatedBody / getValidatedRouterParams (or call it directly
 * on form fields): invalid input becomes a 400 with a readable message instead of a raw issue list.
 */
export function parser<T extends z.ZodType>(schema: T) {
  return (data: unknown): z.infer<T> => {
    const result = schema.safeParse(data)
    if (!result.success) {
      const message = result.error.issues
        .map((i) => (i.path.length ? `${i.path.join('.')}: ${i.message}` : i.message))
        .join('; ')
      throw createError({ statusCode: 400, message })
    }
    return result.data
  }
}

/** True if a database error (anywhere in its cause chain) is a UNIQUE constraint violation. */
export function isUniqueViolation(err: unknown): boolean {
  for (let e = err as { message?: string, cause?: unknown } | undefined; e; e = e.cause as typeof e) {
    if (typeof e.message === 'string' && e.message.includes('UNIQUE constraint failed')) return true
  }
  return false
}
