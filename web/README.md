# Uptown ID

A custom Air Force 1 designer: pick a material for each part of the shoe, share the
design as a link, save it to a public gallery, or get a price. It started as a
high-school project in 2019; this folder is a from-scratch rewrite of it. The
original Nuxt 2 / Express / MySQL app is still in `../frontend` and `../backend`.

Orders are switched off. The summary page shows a price, but nothing is sold.

## Stack

| Layer | Choice |
| --- | --- |
| App | Nuxt 4 (Vue 3, TypeScript), one project for both the pages and the API |
| Styling | Tailwind CSS v4 |
| Database | SQLite via libSQL and Drizzle ORM: a local file in development, [Turso](https://turso.tech) in production |
| Images | Any S3-compatible bucket (Backblaze B2, Cloudflare R2), or the local disk in development |
| Sign-in | Google OAuth through `nuxt-auth-utils`, admins only, in an encrypted cookie session |
| Rendering | `@napi-rs/canvas` draws design PNGs on the server for downloads, the gallery and link previews |
| Hosting | Vercel, served under `/uptownid` |

## Run it locally

Node 22 or newer.

```sh
cd web
npm install
cp .env.example .env      # set NUXT_APP_SECRET; the rest can stay empty
npm run db:seed           # demo shoe and materials, built from ../images
npm run dev               # http://localhost:3000/uptownid/
```

To get into the admin pages without Google, go to `/uptownid/login` and choose
**Dev sign-in**. It signs in as the first email in `NUXT_ADMIN_EMAILS` and only
exists in development.

| Command | What it does |
| --- | --- |
| `npm run dev` | Apply migrations, then start the dev server |
| `npm test` | Unit tests (pricing, design encoding, SVG outline parsing) |
| `npm run typecheck` | Type-check the app and server |
| `npm run db:generate` | Write a migration after changing `server/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `NUXT_DB_URL` |
| `npm run db:seed -- --reset` | Wipe the catalog and gallery and reseed (also clears local uploads) |

## How it fits together

```text
app/                 Vue pages, components and composables
  pages/index.vue      landing page and the lab (designer)
  pages/admin/         catalog management
shared/              Code used by both browser and server
  pricing.ts           the price rules
  design.ts            layer order, design links, publish checklist
  schemas.ts           request validation (zod)
server/
  api/                 JSON API; everything under api/admin needs an admin session
  db/                  Drizzle schema and SQL migrations
  utils/render.ts      design to PNG
scripts/             migrate and seed
tests/               vitest
```

**Shoes are drawn in layers.** An admin uploads an outline SVG with one
`<path id="…">` per part (toe, heel, swoosh…). The SVG's viewBox sets the
coordinate space. For each part and material there is one image (a *variant*),
placed at x, y and width in those coordinates. A design is one variant per part,
drawn in part order, with an optional shadow underneath and a watermark on top.
The browser and the server renderer stack the layers the same way, using
`designLayers()` in `shared/design.ts`.

**Design links** list the chosen variant ids in base 36, for example
`/?shoe=4&d=1z.2a.3b#lab` (old `/design` links redirect there).

**Pricing** is the shoe's base price, plus each chosen image's own price, plus
each material group's ("ring's") upcharge, charged once per distinct material
used on a part that isn't at its default. Sending your own pair takes $100 off,
and shipping is $20 unless you pick it up locally. See `shared/pricing.ts`.

**Admins** are the emails in `NUXT_ADMIN_EMAILS` plus whoever is added on the
Admins page. The admin list is checked on every request, so removing someone
takes effect at once.

**Uploads** must be PNG, JPEG or WebP and 4 MB or smaller, because Vercel
rejects request bodies over 4.5 MB. The outline SVG is parsed on upload and only
its viewBox and path data are kept. The SVG file itself is never served, so it
can't carry scripts onto the site.

## Deploy

The site runs on Vercel at `smorris.site/uptownid`, with a Turso database and a
B2 bucket. All three have free tiers that are plenty for this.

### 1. Database (Turso)

```sh
brew install tursodatabase/tap/turso
turso auth signup
turso db create uptownid
turso db show uptownid --url        # NUXT_DB_URL  (libsql://…)
turso db tokens create uptownid     # NUXT_DB_AUTH_TOKEN
```

### 2. Image bucket (Backblaze B2)

1. Create a bucket and set it to **Public**.
2. Under **Application Keys**, add a key that can read and write only that bucket.
3. Note these values:
   - `NUXT_S3_ENDPOINT`: the bucket's S3 endpoint with `https://` in front,
     for example `https://s3.us-west-004.backblazeb2.com`
   - `NUXT_S3_REGION`: the region from that endpoint, for example `us-west-004`
   - `NUXT_S3_BUCKET`: the bucket name
   - `NUXT_S3_ACCESS_KEY_ID` and `NUXT_S3_SECRET_ACCESS_KEY`: the key ID and
     the application key
   - `NUXT_PUBLIC_ASSET_BASE_URL`: `https://f004.backblazeb2.com/file/<bucket>`
     (copy the host from any file's "Friendly URL")

### 3. Seed production

Run this once from your machine, with the production values in your shell. It
creates the tables and uploads the demo shoe to the bucket:

```sh
export NUXT_DB_URL=… NUXT_DB_AUTH_TOKEN=… NUXT_S3_ENDPOINT=… NUXT_S3_REGION=… \
       NUXT_S3_BUCKET=… NUXT_S3_ACCESS_KEY_ID=… NUXT_S3_SECRET_ACCESS_KEY=…
npm run db:migrate && npm run db:seed
```

### 4. Google sign-in

In [Google Cloud Console](https://console.cloud.google.com/apis/credentials),
create an **OAuth client ID** of type *Web application* and add this
**Authorized redirect URI**:

```text
https://smorris.site/uptownid/auth/google
```

Add `http://localhost:3000/uptownid/auth/google` as well if you want real Google
sign-in locally. Leave the consent screen in **Testing** mode and add yourself as
a test user. That needs no privacy policy or verification.

### 5. Vercel

1. Import the repository as a new project and set **Root Directory** to `web`.
2. Leave the build settings at their defaults. Vercel runs the `vercel-build`
   script from `package.json`, which applies migrations and then builds.
3. Add the environment variables from `.env.example`, using the values from steps
   1, 2 and 4, plus:
   - `NUXT_APP_SECRET`: a new random string, not the one you use locally
   - `NUXT_ADMIN_EMAILS`: your Google email
   - `NUXT_OAUTH_GOOGLE_REDIRECT_URL`: `https://smorris.site/uptownid/auth/google`
   - `NUXT_PUBLIC_SITE_URL`: `https://smorris.site`
4. Deploy, then check `https://<project>.vercel.app/uptownid/`.

### 6. Serve it at smorris.site/uptownid

The personal site is a separate Nuxt app on Vercel. Have it pass `/uptownid`
traffic through to this deployment by adding to its `nuxt.config.ts`:

```ts
routeRules: {
  '/uptownid': { redirect: '/uptownid/' },
  '/uptownid/**': { proxy: 'https://<project>.vercel.app/uptownid/**' }
}
```

On Vercel this becomes an edge rewrite rather than a function call. Because this
app already lives under `/uptownid`, paths pass through unchanged and the sign-in
cookie is set on `smorris.site`.
