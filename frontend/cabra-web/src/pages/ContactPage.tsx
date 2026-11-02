import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { WHATSAPP_NUMBER } from '../utils/whatsapp'
import './ContactPage.css'

const INSTAGRAM = 'https://www.instagram.com/cabra.argentina/'
const TIKTOK = 'https://www.tiktok.com/@cabra.argentina?_r=1&_t=ZS-9B4fcJhJ2ww'
const MAPS_URL = 'https://maps.app.goo.gl/yT9LSbKFtcYTqPzp8'

export function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      await catalogApi.sendContact({ name, email, phone: phone || undefined, message })
      setDone(true)
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el mensaje')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="container contact-page">
      <nav className="breadcrumbs">
        <Link to="/">Inicio</Link> . Contacto
      </nav>
      <h1 className="page-title">Contacto</h1>

      <div className="contact-page__grid">
        <div className="contact-page__info">
          <p>¡Completá el siguiente formulario y responderemos tu consulta a la brevedad!</p>
          <ul>
            <li>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
                +54 9 11 6250-3221
              </a>
            </li>
            <li>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
                Elizalde 535, Gerli
              </a>
            </li>
            <li>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram @cabra.argentina
              </a>
            </li>
            <li>
              <a href={TIKTOK} target="_blank" rel="noopener noreferrer">
                TikTok @cabra.argentina
              </a>
            </li>
          </ul>
        </div>

        <form className="contact-page__form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="contact-name">Nombre</label>
            <input
              id="contact-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-phone">Teléfono</label>
            <input
              id="contact-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="contact-message">Mensaje</label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>
          {error && <p className="error-msg">{error}</p>}
          {done && <p className="contact-page__ok">¡Mensaje enviado! Te contactaremos pronto.</p>}
          <button type="submit" className="btn btn-primary contact-page__submit" disabled={sending}>
            {sending ? 'Enviando...' : 'Enviar'}
          </button>
        </form>
      </div>
    </div>
  )
}
