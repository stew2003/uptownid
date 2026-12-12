import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'turso',
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dbCredentials: {
    url: process.env.NUXT_DB_URL || 'file:.data/uptownid.db',
    authToken: process.env.NUXT_DB_AUTH_TOKEN
  }
})
