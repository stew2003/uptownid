// Google sign-in (OAuth authorization-code flow, handled server-side).
// Only admins can sign in; everyone else gets bounced back with an error.
import type { H3Event } from 'h3'

// nuxt-auth-utils types the event as its framework-neutral RequestEvent; at runtime it's an H3Event
const h3 = (event: unknown) => event as H3Event

export default defineOAuthGoogleEventHandler({
  config: {
    scope: ['openid', 'email', 'profile'],
    authorizationParams: { prompt: 'select_account' }
  },
  async onSuccess(event, { user }) {
    const base = useRuntimeConfig().app.baseURL
    if (!user.email || !user.email_verified || !(await isAdminEmail(user.email))) {
      await clearUserSession(event)
      return sendRedirect(h3(event), `${base}login?error=not-admin`)
    }
    await setUserSession(event, {
      user: { email: user.email.toLowerCase(), name: user.name ?? user.email, picture: user.picture ?? null }
    })
    return sendRedirect(h3(event), `${base}admin`)
  },
  onError(event, error) {
    console.error('Google OAuth error', error)
    return sendRedirect(h3(event), `${useRuntimeConfig().app.baseURL}login?error=oauth`)
  }
})
