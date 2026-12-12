import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from '../db/schema'

export const tables = schema

let instance: ReturnType<typeof drizzle<typeof schema>> | undefined

export function useDb() {
  if (!instance) {
    const config = useRuntimeConfig()
    const client = createClient({
      url: config.dbUrl,
      authToken: config.dbAuthToken || undefined
    })
    // SQLite only enforces foreign keys (and ON DELETE CASCADE) when asked to
    void client.execute('PRAGMA foreign_keys = ON').catch(() => {})
    instance = drizzle(client, { schema })
  }
  return instance
}
