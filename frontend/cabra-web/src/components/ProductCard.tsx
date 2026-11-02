import { Link } from 'react-router-dom'
import type { ProductDto } from '../types'
import { formatPrice } from '../utils/format'
import { imageUrl } from '../api/client'
import './ProductCard.css'

interface Props {
  product: ProductDto
}

export function ProductCard({ product }: Props) {
  const colors = [product.color1, product.color2, product.color3, product.color4].filter(Boolean)

  return (
    <Link to={`/producto/${product.id}`} className="product-card">
      <div className="product-card__image-wrap">
        <img src={imageUrl(product.imageUrl)} alt={product.name} loading="lazy" />
        {product.hasOffer && (
          <span className="product-card__badge">-{product.offerPercent}%</span>
        )}
      </div>
      <div className="product-card__body">
        <p className="product-card__code">Cod {product.code}</p>
        <h3 className="product-card__name">{product.name}</h3>
        <p className="product-card__price">
          {product.hasOffer && (
            <span className="product-card__old">{formatPrice(product.price)}</span>
          )}
          {formatPrice(product.finalPrice)}
        </p>
        {colors.length > 0 && (
          <p className="product-card__colors">{colors.length} colores</p>
        )}
      </div>
    </Link>
  )
}
