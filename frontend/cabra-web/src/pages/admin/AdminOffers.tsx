import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { imageUrl } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import type { OfferDto } from '../../types'
import './AdminTables.css'

const emptyForm = { title: '', description: '', isActive: true }

export function AdminOffers() {
  const { token } = useAuth()
  const [offers, setOffers] = useState<OfferDto[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)

  const load = () => {
    if (!token) return
    catalogApi.getOffers(true, token).then(setOffers)
  }

  useEffect(() => { load() }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      let offer: OfferDto
      if (editingId) {
        offer = await catalogApi.updateOffer(editingId, form, token)
      } else {
        offer = await catalogApi.createOffer(form, token)
      }
      if (imageFile) {
        await catalogApi.uploadOfferImage(offer.id, imageFile, token)
      }
      setForm(emptyForm)
      setEditingId(null)
      setImageFile(null)
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al guardar')
    }
  }

  const startEdit = (o: OfferDto) => {
    setEditingId(o.id)
    setForm({ title: o.title, description: o.description, isActive: o.isActive })
    setImageFile(null)
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar oferta?')) return
    await catalogApi.deleteOffer(id, token)
    load()
  }

  return (
    <div>
      <h1>Ofertas</h1>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Título</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        </div>
        <div className="form-group">
          <label>Descripción</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label>Imagen</label>
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
        </div>
        <div className="form-group">
          <label>
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Activa
          </label>
        </div>
        <button type="submit" className="btn btn-primary">
          {editingId ? 'Actualizar' : 'Crear'} oferta
        </button>
        {editingId && (
          <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(emptyForm) }}>
            Cancelar
          </button>
        )}
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Img</th>
            <th>Título</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {offers.map((o) => (
            <tr key={o.id}>
              <td><img src={imageUrl(o.imageUrl)} alt="" className="admin-thumb" /></td>
              <td>{o.title}</td>
              <td>{o.isActive ? 'Activa' : 'Inactiva'}</td>
              <td className="admin-table__actions">
                <button type="button" onClick={() => startEdit(o)}>Editar</button>
                <button type="button" className="danger" onClick={() => handleDelete(o.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
