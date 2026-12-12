import { idParam } from '../../../../shared/schemas'

/** Everything the editor needs for one shoe. Unpublished shoes are visible to admins only (for previewing). */
export default defineEventHandler(async (event) => {
  const { id } = await getValidatedRouterParams(event, parser(idParam))
  const session = await getUserSession(event)
  const isAdmin = !!session.user && (await isAdminEmail(session.user.email))
  return loadCatalog(id, { publishedOnly: !isAdmin })
})
