import { setupProblems } from '../../../../shared/design'

/** A shoe's full catalog (drafts included) plus its setup checklist. */
export default defineEventHandler(async (event) => {
  const catalog = await loadCatalog(await routeId(event))
  return { ...catalog, problems: setupProblems(catalog) }
})
