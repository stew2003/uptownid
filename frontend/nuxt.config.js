import colors from 'vuetify/es5/util/colors'
require('dotenv').config()

// Public URL the site is served at, e.g. https://smorris.site/uptownid
// Defaults to http://localhost (served at the root) for local development.
const publicUrl = (process.env.PUBLIC_URL || 'http://localhost').replace(
  /\/$/,
  ''
)
const base = new URL(publicUrl).pathname.replace(/\/?$/, '/')

export default {
  mode: 'universal',
  /*
   ** Headers of the page
   */
  head: {
    title: 'UptownID',
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        hid: 'description',
        name: 'description',
        content: process.env.npm_package_description || ''
      }
    ],
    link: [
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        href: `${base}favicon-16x16.png`
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: `${base}favicon-32x32.png`
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '96x96',
        href: `${base}favicon-96x96.png`
      }
    ]
  },
  router: {
    base
  },
  /*
   ** Customize the progress-bar color
   */
  loading: { color: '#fff' },
  /*
   ** Global CSS
   */
  css: [],
  /*
   ** Plugins to load before mounting the App
   */
  plugins: [
    { src: '@/plugins/vue-draggable-resizable.js' },
    { src: '@/plugins/vuedraggable.js' }
  ],
  /*
   ** Nuxt.js dev-modules
   */
  buildModules: [
    // Doc: https://github.com/nuxt-community/eslint-module
    '@nuxtjs/eslint-module',
    // Doc: https://github.com/nuxt-community/stylelint-module
    // Disabled: stylelint 10 is incompatible with the PostCSS 8 that Nuxt 2.18 requires
    // '@nuxtjs/stylelint-module',
    '@nuxtjs/vuetify',
    // Doc: https://github.com/nuxt-community/dotenv-module
    ['@nuxtjs/dotenv', { only: ['DEFAULT_SHOE_WIDTH', 'BUCKET', 'CDN'] }]
  ],
  /*
   ** Nuxt.js modules
   */
  modules: [
    // Doc: https://axios.nuxtjs.org/usage
    '@nuxtjs/axios',
    '@nuxtjs/auth'
  ],
  /*
   ** Axios module configuration
   ** See https://axios.nuxtjs.org/options
   */
  axios: {
    baseURL: 'http://api:8080',
    browserBaseURL: `${publicUrl}/api/v1`
  },
  /*
   ** Auth module configuration
   */
  auth: {
    strategies: {
      google: {
        client_id: process.env.GOOGLE_CLIENT_ID,
        redirect_uri: `${publicUrl}/login`
      }
    },
    redirect: {
      home: '/admin'
    }
  },
  /*
   ** vuetify module configuration
   ** https://github.com/nuxt-community/vuetify-module
   */
  vuetify: {
    customVariables: ['~/assets/variables.scss'],
    theme: {
      light: true,
      themes: {
        light: {
          primary: colors.blue.darken2,
          accent: colors.grey.darken3,
          secondary: colors.amber.darken3,
          info: colors.teal.lighten1,
          warning: colors.amber.base,
          error: colors.deepOrange.accent4,
          success: colors.green.accent3
        }
      }
    }
  },
  /*
   ** Build configuration
   */
  build: {
    /*
     ** You can extend webpack config here
     */
    extend(config, ctx) {}
  }
}
