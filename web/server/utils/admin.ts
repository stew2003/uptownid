import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'

/** Emails in NUXT_ADMIN_EMAILS are always admins, so the first admin can log in to an empty database. */
export function bootstrapAdminEmails(): string[] {
  return useRuntimeConfig()
    .adminEmails.split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export async function isAdminEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase()
  if (bootstrapAdminEmails().includes(normalized)) return true
  const row = await useDb().query.admins.findFirst({ where: eq(tables.admins.email, normalized) })
  return !!row
}

/**
 * Require a logged-in admin. Checks the database on every request, so removing
 * an admin takes effect immediately rather than when their session expires.
 */
export async function requireAdmin(event: H3Event) {
  const { user } = await requireUserSession(event)
  if (!(await isAdminEmail(user.email))) {
    await clearUserSession(event)
    throw createError({ statusCode: 403, message: 'You are not an admin.' })
  }
  return user
}
