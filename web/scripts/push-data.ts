/**
 * Copy your local catalog, gallery and images to production, as they are.
 *
 *   NUXT_DB_URL=libsql://… NUXT_DB_AUTH_TOKEN=… NUXT_S3_ENDPOINT=… NUXT_S3_REGION=… \
 *   NUXT_S3_BUCKET=… NUXT_S3_ACCESS_KEY_ID=… NUXT_S3_SECRET_ACCESS_KEY=… \
 *   npm run db:push-data
 *
 * Reads .data/uptownid.db and .data/uploads, migrates the production database,
 * then copies every row (ids included, so share links and gallery links keep
 * working) and uploads every image under the same key. It refuses to run if the
 * production database already has shoes; add --force to replace them.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { execSync } from 'node:child_process'
import { createClient, type InValue } from '@libsql/client'
import { createS3Storage } from '../server/lib/storage-drivers'

const env = (name: string) => {
  const v = process.env[name]
  if (!v) throw new Error(`Set ${name} to the production value`)
  return v
}
const url = env('NUXT_DB_URL')
if (url.startsWith('file:')) throw new Error('NUXT_DB_URL points at a local file; use the production (libsql://) URL')
const force = process.argv.includes('--force')

const local = createClient({ url: 'file:.data/uptownid.db' })
const remote = createClient({ url, authToken: env('NUXT_DB_AUTH_TOKEN') })
const storage = createS3Storage({
  endpoint: env('NUXT_S3_ENDPOINT'),
  region: process.env.NUXT_S3_REGION || 'auto',
  bucket: env('NUXT_S3_BUCKET'),
  accessKeyId: env('NUXT_S3_ACCESS_KEY_ID'),
  secretAccessKey: env('NUXT_S3_SECRET_ACCESS_KEY')
})

// ---------------------------------------------------------------- database

execSync('tsx scripts/migrate.ts', { stdio: 'inherit', env: process.env })

const { rows: [count] } = await remote.execute('SELECT count(*) AS n FROM shoes')
if (Number(count!.n) > 0 && !force) {
  console.log('Production already has shoes. Run with --force to replace its catalog, gallery and admins.')
  process.exit(1)
}

// Parents before children; parts.default_variant_id is filled in after the variants exist
const TABLES = ['rings', 'options', 'shoes', 'parts', 'variants', 'shop_items', 'admins', 'gallery_entries']
await remote.batch([...[...TABLES].reverse().map((t) => `DELETE FROM ${t}`)], 'write')

for (const table of TABLES) {
  const { rows, columns } = await local.execute(`SELECT * FROM ${table}`)
  const cols = columns.map((c) => `"${c}"`).join(', ')
  const marks = columns.map(() => '?').join(', ')
  const statements = rows.map((row) => ({
    sql: `INSERT INTO ${table} (${cols}) VALUES (${marks})`,
    args: columns.map((c) => (table === 'parts' && c === 'default_variant_id' ? null : row[c]) as InValue)
  }))
  for (let i = 0; i < statements.length; i += 200) await remote.batch(statements.slice(i, i + 200), 'write')
  console.log(`  ${table}: ${rows.length} rows`)
}
const { rows: defaults } = await local.execute('SELECT id, default_variant_id FROM parts WHERE default_variant_id IS NOT NULL')
await remote.batch(
  defaults.map((r) => ({ sql: 'UPDATE parts SET default_variant_id = ? WHERE id = ?', args: [r.default_variant_id, r.id] })),
  'write'
)
console.log('✔ Database copied')

// ---------------------------------------------------------------- images

const root = join('.data', 'uploads')
const files = (readdirSync(root, { recursive: true, withFileTypes: true }) as import('node:fs').Dirent[])
  .filter((d) => d.isFile())
  .map((d) => relative(root, join(d.parentPath, d.name)))
const TYPES: Record<string, string> = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' }
let done = 0
const queue = [...files]
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let key = queue.shift(); key; key = queue.shift()) {
      const type = TYPES[key.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream'
      await storage.put(key.split('\\').join('/'), readFileSync(join(root, key)), type)
      if (++done % 100 === 0) console.log(`  ${done}/${files.length} images`)
    }
  })
)
console.log(`✔ ${files.length} images uploaded`)
local.close()
remote.close()
