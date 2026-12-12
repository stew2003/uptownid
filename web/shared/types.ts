/** Position of an image on a shoe, in the shoe outline's viewBox units. Height follows the image's aspect ratio. */
export interface Placement {
  path: string
  x: number
  y: number
  width: number
}

export interface Ring {
  id: number
  name: string
  price: number
  position: number
}

export interface Option {
  id: number
  ringId: number
  name: string
  iconPath: string | null
  position: number
}

export interface Part {
  id: number
  shoeId: number
  svgId: string
  pathData: string
  name: string
  position: number
  defaultVariantId: number | null
}

export interface Variant {
  id: number
  partId: number
  optionId: number
  imagePath: string
  x: number
  y: number
  width: number
  price: number
}

export interface Shoe {
  id: number
  name: string
  basePrice: number
  width: number
  height: number
  previewPath: string | null
  shadow: Placement | null
  watermark: Placement | null
  published: boolean
}

/** Everything the editor needs for one shoe, loaded in a single request. */
export interface ShoeCatalog {
  shoe: Shoe
  parts: Part[]
  variants: Variant[]
  options: Option[]
  rings: Ring[]
}

export interface ShopItem {
  id: number
  name: string
  imagePath: string
  price: number
  position: number
}

export interface GalleryEntry {
  id: number
  shoeId: number | null
  designName: string | null
  creatorName: string | null
  creatorEmail?: string | null
  imagePath: string
  createdAt: string | Date
  /** Encoded design (see encodeDesign), for reopening it in the lab; null if its shoe is gone. */
  design?: string | null
}
