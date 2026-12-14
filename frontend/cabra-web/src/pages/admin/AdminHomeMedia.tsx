import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'
import type { HomeMediaDto } from '../../types'
import './AdminTables.css'

const emptyForm = {
  platform: 'tiktok',
  title: '',
  urlOrEmbed: '',
  sortOrder: 0,
  isActive: true,
}

export function AdminHomeMedia() {
  const { token } = useAuth()
  const [items, setItems] = useState<HomeMediaDto[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)

  const load = () => {
    if (!token) return
    catalogApi.getHomeMedia(true, token).then(setItems)
  }

  useEffect(() => { load() }, [token])

  const reset = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      if (editingId) await catalogApi.updateHomeMedia(editingId, form, token)
      else await catalogApi.createHomeMedia(form, token)
      reset()
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al guardar')
    }
  }

  const startEdit = (m: HomeMediaDto) => {
    setEditingId(m.id)
    setForm({
      platform: m.platform,
      title: m.title,
      urlOrEmbed: m.embedUrl,
      sortOrder: m.sortOrder,
      isActive: m.isActive,
    })
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar este video/publicación?')) return
    await catalogApi.deleteHomeMedia(id, token)
    load()
  }

  return (
    <div>
      <h1>Videos del inicio</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
        Podés pegar el link de TikTok, YouTube (video o Short) o Instagram (post/reel). También acepta el src de un iframe.
      </p>

      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Plataforma</label>
            <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
              <option value="instagram">Instagram</option>
            </select>
          </div>
          <div className="form-group">
            <label>Título</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Orden</label>
            <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
          </div>
          <div className="form-group form-group--checkbox">
            <label className="admin-checkbox">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              <span>Activo</span>
            </label>
          </div>
        </div>
        <div className="form-group">
          <label>URL o embed</label>
          <input
            value={form.urlOrEmbed}
            onChange={(e) => setForm({ ...form, urlOrEmbed: e.target.value })}
            placeholder="https://www.tiktok.com/@.../video/..."
            required
          />
        </div>
        <div className="admin-form__actions">
          <button type="submit" className="btn btn-primary">{editingId ? 'Actualizar' : 'Agregar'}</button>
          {editingId && <button type="button" className="btn btn-outline" onClick={reset}>Cancelar</button>}
        </div>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Plataforma</th>
            <th>Título</th>
            <th>Orden</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((m) => (
            <tr key={m.id}>
              <td>{m.platform}</td>
              <td>
                {m.title}
                <br /><small style={{ wordBreak: 'break-all' }}>{m.embedUrl}</small>
              </td>
              <td>{m.sortOrder}</td>
              <td>{m.isActive ? 'Activo' : 'Inactivo'}</td>
              <td className="admin-table__actions">
                <button type="button" onClick={() => startEdit(m)}>Editar</button>
                <button type="button" className="danger" onClick={() => handleDelete(m.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
