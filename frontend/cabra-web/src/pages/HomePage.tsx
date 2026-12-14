import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import type { CategoryDto, HomeMediaDto } from '../types'
import './HomePage.css'

export function HomePage() {
  const [media, setMedia] = useState<HomeMediaDto[]>([])
  const [categories, setCategories] = useState<CategoryDto[]>([])

  useEffect(() => {
    catalogApi.getHomeMedia().then(setMedia).catch(console.error)
    catalogApi.getCategories().then(setCategories).catch(console.error)
  }, [])

  return (
    <section className="home-page">
      <div className="container home-page__inner">
        <img src="/logo.jpeg" alt="Cabra" className="home-page__logo" />
        <h1>Cabra</h1>
        <p className="home-page__tagline">Zapatillas con estilo</p>
        <div className="home-page__actions">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/productos?category=${encodeURIComponent(cat.slug)}`}
              className="btn btn-primary"
            >
              {cat.name}
            </Link>
          ))}
          <Link to="/ofertas" className="btn btn-outline">Ofertas</Link>
        </div>

        {media.length > 0 && (
          <div className="home-page__media">
            {media.map((item) => (
              <div key={item.id} className={`home-page__embed home-page__embed--${item.platform}`}>
                <iframe
                  src={item.embedUrl}
                  title={item.title || item.platform}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
