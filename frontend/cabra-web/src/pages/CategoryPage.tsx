import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { ProductCard } from '../components/ProductCard'
import type { CategoryDto, ProductDto } from '../types'
import './CategoryPage.css'

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const subSlug = searchParams.get('sub') ?? ''
  const [category, setCategory] = useState<CategoryDto | null>(null)
  const [products, setProducts] = useState<ProductDto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    Promise.all([
      catalogApi.getCategories(),
      catalogApi.getProducts({ category: slug, subCategory: subSlug || undefined }),
    ])
      .then(([cats, prods]) => {
        setCategory(cats.find((c) => c.slug === slug) ?? null)
        setProducts(prods)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [slug, subSlug])

  const setSubFilter = (sub: string) => {
    if (sub) setSearchParams({ sub })
    else setSearchParams({})
  }

  return (
    <div className="container category-page">
      <h1 className="page-title">{category?.name ?? slug}</h1>

      <div className="category-page__layout">
        <aside className="category-filters">
          <h3>Filtrar por</h3>
          <button
            type="button"
            className={!subSlug ? 'active' : ''}
            onClick={() => setSubFilter('')}
          >
            Todas
          </button>
          {category?.subCategories.map((sub) => (
            <button
              key={sub.id}
              type="button"
              className={subSlug === sub.slug ? 'active' : ''}
              onClick={() => setSubFilter(sub.slug)}
            >
              {sub.name}
            </button>
          ))}
        </aside>

        <div className="category-page__products">
          {loading ? (
            <p>Cargando...</p>
          ) : products.length === 0 ? (
            <p>No hay productos en esta categoría.</p>
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
