import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { imageUrl } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import type { CategoryDto, ProductDto } from '../../types'
import './AdminTables.css'

const emptyForm = {
  name: '',
  code: '',
  price: 0,
  stock: 0,
  color1: '',
  color2: '',
  color3: '',
  color4: '',
  hasOffer: false,
  offerPercent: 0,
  isActive: true,
  subCategoryId: 0,
}

export function AdminProducts() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [products, setProducts] = useState<ProductDto[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null])

  const load = () => {
    catalogApi.getCategories().then((cats) => {
      setCategories(cats)
      const firstSub = cats[0]?.subCategories[0]
      if (firstSub && !form.subCategoryId) {
        setForm((f) => ({ ...f, subCategoryId: firstSub.id }))
      }
    })
    if (token) {
      catalogApi.getProducts({ includeInactive: true }, token).then(setProducts)
    }
  }

  useEffect(() => { load() }, [token])

  const allSubs = categories.flatMap((c) =>
    c.subCategories.map((s) => ({ ...s, categoryName: c.name })),
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      offerPercent: Number(form.offerPercent),
      color1: form.color1 || null,
      color2: form.color2 || null,
      color3: form.color3 || null,
      color4: form.color4 || null,
    }
    try {
      let product: ProductDto
      if (editingId) {
        product = await catalogApi.updateProduct(editingId, payload, token)
      } else {
        product = await catalogApi.createProduct(payload, token)
      }
      for (let slot = 0; slot < 3; slot++) {
        if (imageFiles[slot]) {
          await catalogApi.uploadImage(product.id, imageFiles[slot]!, token, slot + 1)
        }
      }
      setForm(emptyForm)
      setEditingId(null)
      setImageFiles([null, null, null])
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al guardar')
    }
  }

  const startEdit = (p: ProductDto) => {
    setEditingId(p.id)
    setForm({
      name: p.name,
      code: p.code,
      price: p.price,
      stock: p.stock,
      color1: p.color1 ?? '',
      color2: p.color2 ?? '',
      color3: p.color3 ?? '',
      color4: p.color4 ?? '',
      hasOffer: p.hasOffer,
      offerPercent: p.offerPercent,
      isActive: p.isActive,
      subCategoryId: p.subCategoryId,
    })
    setImageFiles([null, null, null])
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar producto?')) return
    await catalogApi.deleteProduct(id, token)
    load()
  }

  const setImageFile = (slot: number, file: File | null) => {
    setImageFiles((prev) => {
      const next = [...prev]
      next[slot] = file
      return next
    })
  }

  return (
    <div>
      <h1 className="page-title">Productos</h1>

      <form className="admin-product-form" onSubmit={handleSubmit}>
        <div className="admin-product-form__grid">
          <div className="form-group">
            <label>Nombre</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Código</label>
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Subcategoría</label>
            <select
              value={form.subCategoryId}
              onChange={(e) => setForm({ ...form, subCategoryId: Number(e.target.value) })}
              required
            >
              {allSubs.map((s) => (
                <option key={s.id} value={s.id}>{s.categoryName} — {s.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Precio</label>
            <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
          </div>
          <div className="form-group">
            <label>Stock</label>
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required />
          </div>
          <div className="form-group">
            <label>Color 1</label>
            <input value={form.color1} onChange={(e) => setForm({ ...form, color1: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Color 2</label>
            <input value={form.color2} onChange={(e) => setForm({ ...form, color2: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Color 3</label>
            <input value={form.color3} onChange={(e) => setForm({ ...form, color3: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Color 4</label>
            <input value={form.color4} onChange={(e) => setForm({ ...form, color4: e.target.value })} />
          </div>
          <div className="form-group">
            <label>
              <input type="checkbox" checked={form.hasOffer} onChange={(e) => setForm({ ...form, hasOffer: e.target.checked })} />
              {' '}Tiene oferta
            </label>
          </div>
          {form.hasOffer && (
            <div className="form-group">
              <label>% Descuento</label>
              <input type="number" step="0.01" value={form.offerPercent} onChange={(e) => setForm({ ...form, offerPercent: Number(e.target.value) })} />
            </div>
          )}
          <div className="form-group">
            <label>
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              {' '}Activo
            </label>
          </div>
          {[0, 1, 2].map((slot) => (
            <div className="form-group" key={slot}>
              <label>Imagen {slot + 1}{slot === 0 ? ' (principal)' : ''}</label>
              <input type="file" accept="image/*" onChange={(e) => setImageFile(slot, e.target.files?.[0] ?? null)} />
            </div>
          ))}
        </div>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary">{editingId ? 'Actualizar' : 'Crear producto'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(emptyForm); setImageFiles([null, null, null]) }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <table className="admin-table" style={{ marginTop: '2rem' }}>
        <thead>
          <tr>
            <th>Img</th><th>Nombre</th><th>Cod</th><th>Precio</th><th>Stock</th><th>Oferta</th><th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td><img src={imageUrl(p.imageUrl)} alt="" className="admin-thumb" /></td>
              <td>{p.name}</td>
              <td>{p.code}</td>
              <td>{p.finalPrice}</td>
              <td>{p.stock}</td>
              <td>{p.hasOffer ? `-${p.offerPercent}%` : '—'}</td>
              <td className="admin-table__actions">
                <button type="button" onClick={() => startEdit(p)}>Editar</button>
                <button type="button" className="danger" onClick={() => handleDelete(p.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
