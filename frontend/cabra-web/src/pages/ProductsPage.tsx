import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { ProductCard } from '../components/ProductCard'
import type { ProductDto } from '../types'

export function ProductsPage() {
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category') || undefined
  const subcategory = searchParams.get('subcategory') || undefined
  const [products, setProducts] = useState<ProductDto[]>([])
  const [title, setTitle] = useState('Productos')

  useEffect(() => {
    const params: Record<string, string | undefined> = {}
    if (category) params.category = category
    if (subcategory) params.subcategory = subcategory

    catalogApi.getProducts(params).then(setProducts).catch(console.error)

    if (subcategory && category) {
      setTitle(`${category.replace(/-/g, ' ')} / ${subcategory.replace(/-/g, ' ')}`)
      catalogApi.getCategories().then((cats) => {
        const cat = cats.find((c) => c.slug === category)
        const sub = cat?.subCategories.find((s) => s.slug === subcategory)
        if (cat && sub) setTitle(`${cat.name} — ${sub.name}`)
        else if (cat) setTitle(cat.name)
      }).catch(() => {})
    } else if (category) {
      setTitle(category.replace(/-/g, ' '))
      catalogApi.getCategories().then((cats) => {
        const cat = cats.find((c) => c.slug === category)
        if (cat) setTitle(cat.name)
      }).catch(() => {})
    } else {
      setTitle('Productos')
    }
  }, [category, subcategory])

  return (
    <div className="container" style={{ paddingBottom: '3rem' }}>
      <h1 className="page-title" style={{ textTransform: 'capitalize' }}>{title}</h1>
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
