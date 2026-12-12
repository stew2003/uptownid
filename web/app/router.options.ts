import type { RouterConfig } from '@nuxt/schema'

/**
 * Scrolling between pages. Same as Nuxt's default, plus: arriving at the home page
 * from another page (or from a shared design link) opens straight onto the lab,
 * while a fresh visit starts at the landing video.
 */
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    // query-only changes (the lab keeps the design in the URL) shouldn't scroll
    if (to.path === from.path && to.hash === from.hash && from.matched.length) return false

    const nuxtApp = useNuxtApp()
    return new Promise((resolve) => {
      nuxtApp.hooks.hookOnce('page:finish', () => {
        requestAnimationFrame(() => {
          if (savedPosition) return resolve(savedPosition)
          if (to.hash) return resolve({ el: to.hash })
          const fromElsewhere = from.matched.length > 0
          if (to.path === '/' && (fromElsewhere || to.query.d)) return resolve({ el: '#lab' })
          resolve({ top: 0 })
        })
      })
    })
  }
}
