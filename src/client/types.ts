export interface PriceTier {
  quantity: string
  price: number
}

export interface Modifiers {
  temperature?: string[]
  noodleType?: string[]
  fryingDegree?: string[]
  brothType?: string[]
  spiceLevel?: string[]
}

export interface MenuItem {
  _id: string
  name: string
  nameLocal?: string
  nameChinese?: string
  description?: string
  price: number
  quantity?: string
  priceTiers?: PriceTier[]
  categoryId: string
  sortOrder: number
  isAvailable: boolean
  isFeatured?: boolean
  isSweet?: boolean
  isGlutenFree?: boolean
  itemCode?: string
  imageUrl?: string
  allergenNumbers?: number[]
  allergenCodes?: string[]
  dietaryTags?: string[]
  modifiers?: Modifiers
}

export interface Category {
  _id: string
  name: string
  displayName: string
  displayNameLocal?: string
  subtitle?: string
  sortOrder: number
  isActive: boolean
  items: MenuItem[]
}

export interface FullMenu {
  categories: Category[]
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}
