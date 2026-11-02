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

export interface ProductDto {
  id: number
  name: string
  code: string
  color: string | null
  description: string | null
  price: number
  stock: number
  availableSizes: number[]
  imageUrl: string | null
  imageUrl2: string | null
  imageUrl3: string | null
  imageUrl4: string | null
  imageUrl5: string | null
  isActive: boolean
}

export interface OfferDto {
  id: number
  title: string
  description: string
  imageUrl: string | null
  isActive: boolean
  createdAt: string
}

export interface ContactMessageDto {
  id: number
  name: string
  email: string
  phone: string | null
  message: string
  isRead: boolean
  createdAt: string
}

export interface CartItem {
  productId: number
  name: string
  code: string
  quantity: number
  unitPrice: number
  imageUrl: string | null
  color?: string | null
  size?: number | null
}

/** Unique cart line: same product + size (+ color) = separate lines */
export function cartLineKey(productId: number, size?: number | null, color?: string | null) {
  return `${productId}::${size ?? ''}::${color?.trim() || ''}`
}

export const ALL_SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46] as const
