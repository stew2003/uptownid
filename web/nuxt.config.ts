import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  // components are referenced by file name, without their folder as a prefix
  components: [{ path: '~/components', pathPrefix: false }],

  app: {
    // Served under smorris.site/uptownid. Override with NUXT_APP_BASE_URL.
    baseURL: '/uptownid/',
    head: {
      title: 'UptownID',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: 'Design your own custom Air Force 1s.' },
        { name: 'theme-color', content: '#f6f6f6' }
      ]
    }
  },

  runtimeConfig: {
    // Database: a local file in dev, Turso (libSQL) in production
    dbUrl: 'file:.data/uptownid.db',
    dbAuthToken: '',

    // S3-compatible storage (Backblaze B2, Cloudflare R2, ...). Empty = local disk.
    s3: {
      endpoint: '',
      region: 'auto',
      bucket: '',
      accessKeyId: '',
      secretAccessKey: ''
    },

    // Comma-separated emails that are always admins (bootstraps the Admins table)
    adminEmails: '',

    oauth: {
      google: { clientId: '', clientSecret: '', redirectURL: '' }
    },

    public: {
      // Where uploaded files are publicly readable. Empty = served by this app.
      assetBaseUrl: '',
      // Public origin the site is reached at (for share previews), e.g. https://smorris.site
      siteUrl: ''
    }
  },

  vite: {
    plugins: [tailwindcss()]
  },

  nitro: {
    // @napi-rs/canvas ships a native binary; keep it out of the bundle
    externals: { external: ['@napi-rs/canvas'] }
  }
})
