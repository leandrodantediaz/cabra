import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { imageUrl } from '../api/client'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import { productImages } from '../utils/productImages'
import type { ProductDto } from '../types'
import './ProductPage.css'

export function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<ProductDto | null>(null)
  const [qty, setQty] = useState(1)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [colorError, setColorError] = useState(false)
  const [added, setAdded] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const { addItem } = useCart()

  useEffect(() => {
    if (!id) return
    catalogApi.getProduct(Number(id)).then((p) => {
      setProduct(p)
      setActiveImage(0)
      setSelectedColor(null)
      setColorError(false)
      setQty(1)
    }).catch(console.error)
  }, [id])

  if (!product) return <div className="container"><p>Cargando...</p></div>

  const colors = [product.color1, product.color2, product.color3, product.color4].filter(
    (c): c is string => Boolean(c),
  )
  const images = productImages(product)
  const needsColor = colors.length > 0

  const handleAdd = () => {
    if (needsColor && !selectedColor) {
      setColorError(true)
      return
    }
    addItem(product, qty, selectedColor)
    setAdded(true)
    setColorError(false)
    setTimeout(() => setAdded(false), 2500)
  }

  return (
    <div className="container product-page">
      <nav className="breadcrumbs">
        <Link to="/">Inicio</Link> |{' '}
        <Link to={`/categoria/${product.categorySlug}`}>{product.categoryName}</Link> |{' '}
        {product.name}
      </nav>

      <div className="product-page__grid">
        <div className="product-page__gallery">
          <div className="product-page__image">
            <img src={imageUrl(images[activeImage] ?? product.imageUrl)} alt={product.name} />
          </div>
          {images.length > 1 && (
            <div className="product-page__thumbs">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  className={`product-page__thumb ${i === activeImage ? 'active' : ''}`}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={imageUrl(img)} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-page__info">
          <p className="product-page__code">Cod {product.code}</p>
          <h1>{product.name}</h1>
          <p className="product-page__price">
            {product.hasOffer && (
              <span className="product-page__old">{formatPrice(product.price)}</span>
            )}
            {formatPrice(product.finalPrice)}
            {product.hasOffer && (
              <span className="product-page__offer-badge">-{product.offerPercent}% OFF</span>
            )}
          </p>

          {needsColor && (
            <div className="product-page__colors">
              <strong>Elegí un color:</strong>
              <div className="color-chips" role="group" aria-label="Colores disponibles">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-chip ${selectedColor === c ? 'color-chip--selected' : ''}`}
                    onClick={() => {
                      setSelectedColor(c)
                      setColorError(false)
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {colorError && (
                <p className="product-page__color-error">Seleccioná un color para continuar</p>
              )}
            </div>
          )}

          <p className="product-page__stock">
            {product.stock > 0 ? `${product.stock} en stock` : 'Sin stock'}
          </p>

          <div className="product-page__qty">
            <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty(qty + 1)}>+</button>
          </div>

          <button
            type="button"
            className="btn btn-primary product-page__add"
            onClick={handleAdd}
            disabled={product.stock <= 0}
          >
            Agregar al carrito
          </button>
          {added && <p className="product-page__added">¡Producto agregado al carrito!</p>}
        </div>
      </div>
    </div>
  )
}
