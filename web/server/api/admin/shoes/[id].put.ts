import { eq } from 'drizzle-orm'
import { shoeInput } from '../../../../shared/schemas'
import { resolveSelection, defaultSelection, setupProblems } from '../../../../shared/design'

/** Update name, price or published state. Publishing requires a complete shoe. */
export default defineEventHandler(async (event) => {
  const id = await routeId(event)
  const body = await readValidatedBody(event, parser(shoeInput.partial()))

  if (body.published) {
    const catalog = await loadCatalog(id)
    const problems = setupProblems(catalog)
    if (problems.length) throw createError({ statusCode: 409, message: `Can't publish yet: ${problems.join('; ')}` })
    const check = resolveSelection(catalog, [...defaultSelection(catalog).values()])
    if (!check.ok) throw createError({ statusCode: 409, message: `Can't publish yet: ${check.error}` })
  }

  const [shoe] = await useDb().update(tables.shoes).set(body).where(eq(tables.shoes.id, id)).returning()
  if (!shoe) throw createError({ statusCode: 404, message: 'Shoe not found' })
  return shoe
})
