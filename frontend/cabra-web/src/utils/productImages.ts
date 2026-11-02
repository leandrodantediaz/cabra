import type { ProductDto } from '../types'

export function productImages(product: ProductDto): string[] {
  return [
    product.imageUrl,
    product.imageUrl2,
    product.imageUrl3,
    product.imageUrl4,
    product.imageUrl5,
  ].filter((url): url is string => Boolean(url))
}

export function primaryImage(product: ProductDto): string | null {
  return product.imageUrl
}
