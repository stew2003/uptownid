import { eq, inArray, max, type SQL } from 'drizzle-orm'
import type { SQLiteColumn, SQLiteTable } from 'drizzle-orm/sqlite-core'
import { idParam } from '../../shared/schemas'

type PositionedTable = SQLiteTable & { id: SQLiteColumn, position: SQLiteColumn }

export async function routeId(event: Parameters<typeof getValidatedRouterParams>[0]): Promise<number> {
  return (await getValidatedRouterParams(event, parser(idParam))).id
}

/** Position for a new row: one after the current last. */
export async function nextPosition(table: PositionedTable, where?: SQL): Promise<number> {
  const [row] = await useDb().select({ value: max(table.position) }).from(table).where(where)
  return ((row?.value as number | null) ?? -1) + 1
}

/** Set position = index for each id, in one atomic batch. */
export async function reorder(table: PositionedTable, ids: number[]) {
  const db = useDb()
  const [first, ...rest] = ids.map((id, index) =>
    db.update(table).set({ position: index } as never).where(eq(table.id, id))
  )
  if (first) await db.batch([first, ...rest])
}

/** Parse a multipart text field as a number (forms send everything as strings). */
export function numberField(fields: Record<string, string>, name: string): number | undefined {
  const raw = fields[name]
  return raw == null || raw === '' ? undefined : Number(raw)
}

/** Delete variants (and their images), first unsetting any part that uses one as its default. */
export async function deleteVariants(variantIds: number[]) {
  if (!variantIds.length) return
  const db = useDb()
  const doomed = await db
    .select({ imagePath: tables.variants.imagePath })
    .from(tables.variants)
    .where(inArray(tables.variants.id, variantIds))
  await db.batch([
    db
      .update(tables.parts)
      .set({ defaultVariantId: null })
      .where(inArray(tables.parts.defaultVariantId, variantIds)),
    db.delete(tables.variants).where(inArray(tables.variants.id, variantIds))
  ])
  await deleteStored(...doomed.map((v) => v.imagePath))
}

/** Delete parts and everything drawn for them. */
export async function deleteParts(partIds: number[]) {
  if (!partIds.length) return
  const db = useDb()
  const variants = await db
    .select({ id: tables.variants.id })
    .from(tables.variants)
    .where(inArray(tables.variants.partId, partIds))
  await deleteVariants(variants.map((v) => v.id))
  await db.delete(tables.parts).where(inArray(tables.parts.id, partIds))
}
