import { useEffect, useState } from 'react'
import { catalogApi } from '../api/catalog'
import { ProductCard } from '../components/ProductCard'
import type { ProductDto } from '../types'

export function ProductsPage() {
  const [products, setProducts] = useState<ProductDto[]>([])

  useEffect(() => {
    catalogApi.getProducts().then(setProducts).catch(console.error)
  }, [])

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <h1 className="page-title">Productos</h1>
      {products.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Todavía no hay productos publicados.</p>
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
