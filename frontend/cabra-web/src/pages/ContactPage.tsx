import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { useSettings } from '../context/SettingsContext'
import './ContactPage.css'

export function ContactPage() {
  const { settings } = useSettings()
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
            {settings.whatsAppNumber && (
              <li>
                <a href={`https://wa.me/${settings.whatsAppNumber}`} target="_blank" rel="noopener noreferrer">
                  {settings.whatsAppDisplay || settings.whatsAppNumber}
                </a>
              </li>
            )}
            {settings.mapsUrl && (
              <li>
                <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer">
                  {settings.mapsLabel || 'Ubicación'}
                </a>
              </li>
            )}
            {settings.instagramUrl && (
              <li>
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            )}
            {settings.tikTokUrl && (
              <li>
                <a href={settings.tikTokUrl} target="_blank" rel="noopener noreferrer">
                  TikTok
                </a>
              </li>
            )}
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
