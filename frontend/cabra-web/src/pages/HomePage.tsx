import { Link } from 'react-router-dom'
import './HomePage.css'

export function HomePage() {
  return (
    <section className="home-page">
      <div className="container home-page__inner">
        <img src="/logo.jpeg" alt="Cabra" className="home-page__logo" />
        <h1>Cabra</h1>
        <p className="home-page__tagline">Zapatillas con estilo</p>
        <div className="home-page__actions">
          <Link to="/productos" className="btn btn-primary">Ver productos</Link>
          <Link to="/ofertas" className="btn btn-outline">Ofertas</Link>
        </div>

        <div className="home-page__tiktok">
          <iframe
            height="578"
            width="325"
            src="https://www.tiktok.com/player/v1/7699568909506120980?embed_from=webapp_share&music_info=1&description=1&autoplay=1&muted=1"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
            title="PROMOCIÓN DE OCTUBRE🤩 1 par x $59.000 ✅👞 2 pares x $100.000✅👞👞 #fabricas #calzadohombres #zapatillascuero #nacional #calzado"
            allowFullScreen
            loading="lazy"
          />
        </div>
      </div>
    </section>
  )
}
