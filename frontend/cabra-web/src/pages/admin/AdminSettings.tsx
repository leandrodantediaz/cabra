import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'
import type { SiteSettingsDto } from '../../types'
import './AdminTables.css'

export function AdminSettings() {
  const { token } = useAuth()
  const { settings, refresh } = useSettings()
  const [form, setForm] = useState<SiteSettingsDto>(settings)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setForm(settings)
  }, [settings])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      await catalogApi.updateSettings(form, token)
      await refresh()
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al guardar')
    }
  }

  return (
    <div>
      <h1>Redes y contacto</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
        Estos datos se usan en el pie de página, contacto y el botón de WhatsApp.
      </p>

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form__row">
          <div className="form-group">
            <label>WhatsApp (solo números, con código país)</label>
            <input
              value={form.whatsAppNumber}
              onChange={(e) => setForm({ ...form, whatsAppNumber: e.target.value })}
              placeholder="5491121651188"
            />
          </div>
          <div className="form-group">
            <label>WhatsApp (texto a mostrar)</label>
            <input
              value={form.whatsAppDisplay}
              onChange={(e) => setForm({ ...form, whatsAppDisplay: e.target.value })}
              placeholder="+54 9 11 2165-1188"
            />
          </div>
        </div>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Instagram URL</label>
            <input value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} />
          </div>
          <div className="form-group">
            <label>TikTok URL</label>
            <input value={form.tikTokUrl} onChange={(e) => setForm({ ...form, tikTokUrl: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Facebook URL (opcional)</label>
            <input value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} />
          </div>
        </div>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Maps link (abrir en Google Maps)</label>
            <input value={form.mapsUrl} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Maps texto (dirección)</label>
            <input value={form.mapsLabel} onChange={(e) => setForm({ ...form, mapsLabel: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label>Maps embed (src del iframe)</label>
          <input value={form.mapsEmbed} onChange={(e) => setForm({ ...form, mapsEmbed: e.target.value })} />
        </div>
        <div className="admin-form__actions">
          <button type="submit" className="btn btn-primary">Guardar</button>
          {saved && <span style={{ color: 'green', alignSelf: 'center' }}>Guardado</span>}
        </div>
      </form>
    </div>
  )
}
