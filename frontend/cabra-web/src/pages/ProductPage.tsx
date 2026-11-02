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
  const [selectedSize, setSelectedSize] = useState<number | null>(null)
  const [sizeError, setSizeError] = useState(false)
  const [added, setAdded] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const { addItem } = useCart()

  useEffect(() => {
    if (!id) return
    catalogApi.getProduct(Number(id)).then((p) => {
      setProduct(p)
      setActiveImage(0)
      setSelectedSize(null)
      setSizeError(false)
      setQty(1)
    }).catch(console.error)
  }, [id])

  if (!product) return <div className="container"><p>Cargando...</p></div>

  const images = productImages(product)
  const sizes = product.availableSizes ?? []

  const handleAdd = () => {
    if (sizes.length > 0 && selectedSize == null) {
      setSizeError(true)
      return
    }
    addItem(product, qty, selectedSize)
    setAdded(true)
    setSizeError(false)
    setTimeout(() => setAdded(false), 2500)
  }

  return (
    <div className="container product-page">
      <nav className="breadcrumbs">
        <Link to="/">Inicio</Link> |{' '}
        <Link to="/productos">Productos</Link> |{' '}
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
          {product.color && <p className="product-page__stock">Color: {product.color}</p>}
          <p className="product-page__price">{formatPrice(product.price)}</p>

          {product.description && (
            <p className="product-page__stock">{product.description}</p>
          )}

          <div className="product-page__sizes">
            <strong>Elegí un talle:</strong>
            {sizes.length > 0 ? (
              <div className="size-chips" role="group" aria-label="Talles disponibles">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`size-chip ${selectedSize === s ? 'size-chip--selected' : ''}`}
                    onClick={() => {
                      setSelectedSize(s)
                      setSizeError(false)
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : (
              <p className="product-page__sizes-empty">
                Este producto no tiene talles cargados. Consultanos por WhatsApp.
              </p>
            )}
            {sizeError && (
              <p className="product-page__color-error">Seleccioná un talle para continuar</p>
            )}
          </div>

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
