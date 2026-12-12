import { sql } from 'drizzle-orm'
import {
  sqliteTable,
  integer,
  text,
  uniqueIndex,
  index,
  type AnySQLiteColumn
} from 'drizzle-orm/sqlite-core'
import type { Placement } from '../../shared/types'

const timestamps = {
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`)
}

/** A group of materials sold at the same upcharge, e.g. "Solids", "Exotics", "Designer". */
export const rings = sqliteTable('rings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  /** Charged once per distinct material from this ring used on a non-default part (cents). */
  price: integer('price').notNull().default(0),
  position: integer('position').notNull().default(0)
})

/** A single material or color, e.g. "Python". */
export const options = sqliteTable(
  'options',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    ringId: integer('ring_id')
      .notNull()
      .references(() => rings.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    iconPath: text('icon_path'),
    position: integer('position').notNull().default(0)
  },
  (t) => [index('options_ring_idx').on(t.ringId)]
)

/** A base shoe. Its outline SVG defines the clickable parts and the coordinate space. */
export const shoes = sqliteTable('shoes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  basePrice: integer('base_price').notNull().default(0),
  /** Size of the outline SVG's viewBox; every Placement is in these units. 0 until an outline is uploaded. */
  width: integer('width').notNull().default(0),
  height: integer('height').notNull().default(0),
  previewPath: text('preview_path'),
  shadow: text('shadow', { mode: 'json' }).$type<Placement | null>(),
  watermark: text('watermark', { mode: 'json' }).$type<Placement | null>(),
  published: integer('published', { mode: 'boolean' }).notNull().default(false),
  ...timestamps
})

/** A clickable region of a shoe, matching a <path id="..."> in the outline SVG. */
export const parts = sqliteTable(
  'parts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    shoeId: integer('shoe_id')
      .notNull()
      .references(() => shoes.id, { onDelete: 'cascade' }),
    svgId: text('svg_id').notNull(),
    /** The part's outline (SVG path "d"), drawn as the clickable region in the editor. */
    pathData: text('path_data').notNull(),
    name: text('name').notNull(),
    position: integer('position').notNull().default(0),
    defaultVariantId: integer('default_variant_id').references(
      (): AnySQLiteColumn => variants.id,
      { onDelete: 'set null' }
    )
  },
  (t) => [uniqueIndex('parts_shoe_svg_idx').on(t.shoeId, t.svgId)]
)

/** The image of one part in one material, positioned on the shoe. */
export const variants = sqliteTable(
  'variants',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    partId: integer('part_id')
      .notNull()
      .references(() => parts.id, { onDelete: 'cascade' }),
    optionId: integer('option_id')
      .notNull()
      .references(() => options.id, { onDelete: 'cascade' }),
    imagePath: text('image_path').notNull(),
    x: integer('x').notNull(),
    y: integer('y').notNull(),
    width: integer('width').notNull(),
    /** Extra charge for this part in this material (cents). */
    price: integer('price').notNull().default(0)
  },
  (t) => [uniqueIndex('variants_part_option_idx').on(t.partId, t.optionId)]
)

/** Pre-made designs. */
export const shopItems = sqliteTable('shop_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  imagePath: text('image_path').notNull(),
  price: integer('price').notNull(),
  position: integer('position').notNull().default(0),
  ...timestamps
})

/** Designs people saved from the editor. */
export const galleryEntries = sqliteTable(
  'gallery_entries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    shoeId: integer('shoe_id').references(() => shoes.id, { onDelete: 'set null' }),
    designName: text('design_name'),
    creatorName: text('creator_name'),
    /** Optional; only visible to admins. */
    creatorEmail: text('creator_email'),
    imagePath: text('image_path').notNull(),
    variantIds: text('variant_ids', { mode: 'json' }).$type<number[]>().notNull(),
    ...timestamps
  },
  (t) => [index('gallery_created_idx').on(t.createdAt)]
)

export const admins = sqliteTable('admins', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  name: text('name'),
  ...timestamps
})
