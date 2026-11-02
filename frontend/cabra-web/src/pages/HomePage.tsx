import { contactMessage, openWhatsApp } from '../utils/whatsapp'
import './HomePage.css'

export function HomePage() {
  return (
    <section className="home-page">
      <div className="container home-page__inner">
        <img src="/logo.jpeg" alt="Cabra" className="home-page__logo" />
        <h1>Cabra</h1>
        <p className="home-page__tagline">Estilo en blanco y negro</p>
        <button
          type="button"
          className="btn btn-primary home-page__cta"
          onClick={() => openWhatsApp(contactMessage())}
        >
          Contactanos por WhatsApp
        </button>
      </div>
    </section>
  )
}
