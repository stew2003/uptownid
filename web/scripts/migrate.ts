// Apply pending database migrations. Runs before `nuxt dev` and on every Vercel build.
import { mkdirSync } from 'node:fs'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

const url = process.env.NUXT_DB_URL || 'file:.data/uptownid.db'
if (url.startsWith('file:')) mkdirSync('.data', { recursive: true })

const client = createClient({ url, authToken: process.env.NUXT_DB_AUTH_TOKEN || undefined })
await migrate(drizzle(client), { migrationsFolder: './server/db/migrations' })
console.log(`✔ Database migrated (${url.replace(/\?.*/, '')})`)
client.close()
