import { Link } from 'react-router-dom'
import type { ProductDto } from '../types'
import { formatPrice } from '../utils/format'
import { imageUrl } from '../api/client'
import './ProductCard.css'

interface Props {
  product: ProductDto
}

export function ProductCard({ product }: Props) {
  return (
    <Link to={`/producto/${product.id}`} className="product-card">
      <div className="product-card__image-wrap">
        <img src={imageUrl(product.imageUrl)} alt={product.name} loading="lazy" />
      </div>
      <div className="product-card__body">
        <p className="product-card__code">Cod {product.code}</p>
        <h3 className="product-card__name">{product.name}</h3>
        {product.color && <p className="product-card__colors">Color: {product.color}</p>}
        <p className="product-card__price">{formatPrice(product.price)}</p>
      </div>
    </Link>
  )
}
