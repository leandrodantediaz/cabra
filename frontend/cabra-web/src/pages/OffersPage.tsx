import { useEffect, useState } from 'react'
import { catalogApi } from '../api/catalog'
import { imageUrl } from '../api/client'
import { openWhatsApp } from '../utils/whatsapp'
import type { OfferDto } from '../types'
import './OffersPage.css'

export function OffersPage() {
  const [offers, setOffers] = useState<OfferDto[]>([])

  useEffect(() => {
    catalogApi.getOffers().then(setOffers).catch(console.error)
  }, [])

  const wantOffer = (offer: OfferDto) => {
    openWhatsApp(
      `Hola! Quiero esta oferta:\n*${offer.title}*\n${offer.description}`,
    )
  }

  return (
    <div className="container offers-page">
      <h1 className="page-title">Ofertas</h1>
      {offers.length === 0 ? (
        <p className="offers-page__empty">No hay ofertas disponibles por el momento.</p>
      ) : (
        <div className="offers-page__list">
          {offers.map((offer) => (
            <article key={offer.id} className="offer-card">
              {offer.imageUrl && (
                <div className="offer-card__image">
                  <img src={imageUrl(offer.imageUrl)} alt={offer.title} />
                </div>
              )}
              <div className="offer-card__body">
                <h2>{offer.title}</h2>
                <p>{offer.description}</p>
                <button
                  type="button"
                  className="btn btn-primary offer-card__cta"
                  onClick={() => wantOffer(offer)}
                >
                  Quiero esta oferta
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
