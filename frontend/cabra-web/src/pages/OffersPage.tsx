import { useEffect, useState } from 'react'
import { catalogApi } from '../api/catalog'
import { ProductCard } from '../components/ProductCard'
import type { ProductDto } from '../types'

export function OffersPage() {
  const [products, setProducts] = useState<ProductDto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    catalogApi.getOffers()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="container">
      <h1 className="page-title">Ofertas</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Productos con los descuentos más altos
      </p>
      {loading ? (
        <p>Cargando...</p>
      ) : products.length === 0 ? (
        <p>No hay ofertas activas por el momento.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
