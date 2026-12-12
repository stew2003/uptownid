// Local development only: sign in as the first NUXT_ADMIN_EMAILS address without Google.
// `import.meta.dev` is false in production builds, so this route is inert there.
export default defineEventHandler(async (event) => {
  if (!import.meta.dev) throw createError({ statusCode: 404, message: 'Not found' })
  const email = bootstrapAdminEmails()[0]
  if (!email) throw createError({ statusCode: 400, message: 'Set NUXT_ADMIN_EMAILS in .env first' })
  await setUserSession(event, { user: { email, name: 'Dev Admin', picture: null } })
  return sendRedirect(event, `${useRuntimeConfig().app.baseURL}admin`)
})
