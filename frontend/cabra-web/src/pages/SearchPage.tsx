import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { ProductCard } from '../components/ProductCard'
import type { ProductDto } from '../types'

export function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const [products, setProducts] = useState<ProductDto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!q) {
      setProducts([])
      setLoading(false)
      return
    }
    setLoading(true)
    catalogApi.getProducts({ search: q })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [q])

  return (
    <div className="container">
      <h1 className="page-title">Resultados de búsqueda</h1>
      {q && (
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Mostrando {products.length} resultado{products.length !== 1 ? 's' : ''} para <strong>&quot;{q}&quot;</strong>
        </p>
      )}
      {loading ? (
        <p>Cargando...</p>
      ) : !q ? (
        <p>Ingresá un término de búsqueda.</p>
      ) : products.length === 0 ? (
        <p>No se encontraron productos.</p>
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
