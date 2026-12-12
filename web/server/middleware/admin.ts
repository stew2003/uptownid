// Every /api/admin/** route requires a signed-in admin.
export default defineEventHandler(async (event) => {
  if (event.path.includes('/api/admin/') || event.path.endsWith('/api/admin')) {
    event.context.admin = await requireAdmin(event)
  }
})
