import { createRequire } from 'node:module'
import { createClient as createRemoteClient, type Client } from '@libsql/client/web'
import { drizzle } from 'drizzle-orm/libsql/web'
import * as schema from '../db/schema'

export const tables = schema

let instance: ReturnType<typeof drizzle<typeof schema>> | undefined

/**
 * Turso is reached over HTTPS with the pure-JS client. Only a local SQLite file needs
 * the native driver, and it's loaded only then: its binary isn't in the server bundle,
 * so importing it in production (Vercel) crashes every database route.
 */
function createDbClient(url: string, authToken?: string): Client {
  if (!url.startsWith('file:')) return createRemoteClient({ url, authToken })
  const native = createRequire(import.meta.url)('@libsql/client') as typeof import('@libsql/client')
  return native.createClient({ url, authToken })
}

export function useDb() {
  if (!instance) {
    const config = useRuntimeConfig()
    const client = createDbClient(config.dbUrl, config.dbAuthToken || undefined)
    // SQLite only enforces foreign keys (and ON DELETE CASCADE) when asked to
    void client.execute('PRAGMA foreign_keys = ON').catch(() => {})
    instance = drizzle(client, { schema })
  }
  return instance
}
