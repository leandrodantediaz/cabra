export interface UserDto {
  id: string
  email: string
  fullName: string
  role: 'Admin' | 'Cliente'
}

export interface AuthResponse {
  token: string
  expiresAt: string
  user: UserDto
}

export interface SubCategoryDto {
  id: number
  categoryId: number
  name: string
  slug: string
}

export interface CategoryDto {
  id: number
  name: string
  slug: string
  subCategories: SubCategoryDto[]
}

export interface ProductDto {
  id: number
  name: string
  code: string
  price: number
  finalPrice: number
  stock: number
  imageUrl: string | null
  imageUrl2: string | null
  imageUrl3: string | null
  color1: string | null
  color2: string | null
  color3: string | null
  color4: string | null
  hasOffer: boolean
  offerPercent: number
  isActive: boolean
  subCategoryId: number
  subCategoryName: string
  subCategorySlug: string
  categoryId: number
  categoryName: string
  categorySlug: string
}

export interface CartItem {
  productId: number
  name: string
  code: string
  quantity: number
  unitPrice: number
  imageUrl: string | null
  color?: string | null
}

/** Unique cart line: same product + different color = separate lines */
export function cartLineKey(productId: number, color?: string | null) {
  return `${productId}::${color?.trim() || ''}`
}
