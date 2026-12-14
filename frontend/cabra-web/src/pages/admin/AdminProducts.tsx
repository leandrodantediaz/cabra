import { useEffect, useMemo, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { imageUrl } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { ALL_SIZES, type CategoryDto, type ProductDto } from '../../types'
import './AdminTables.css'

const emptyForm = {
  name: '',
  code: '',
  color: '',
  description: '',
  price: 0,
  stock: 0,
  availableSizes: [] as number[],
  isActive: true,
  subCategoryId: '' as number | '',
}

export function AdminProducts() {
  const { token } = useAuth()
  const [products, setProducts] = useState<ProductDto[]>([])
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [imageFiles, setImageFiles] = useState<(File | null)[]>([null, null, null, null, null])
  const [priceError, setPriceError] = useState('')

  const imagePreviews = useMemo(
    () => imageFiles.map((file) => (file ? URL.createObjectURL(file) : null)),
    [imageFiles],
  )

  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => {
        if (url) URL.revokeObjectURL(url)
      })
    }
  }, [imagePreviews])

  const load = () => {
    if (!token) return
    catalogApi.getProducts({ includeInactive: true }, token).then(setProducts)
    catalogApi.getCategories(true, token).then(setCategories)
  }

  useEffect(() => { load() }, [token])

  const subOptions = useMemo(
    () => categories.flatMap((c) =>
      c.subCategories.map((s) => ({
        id: s.id,
        label: `${c.name} — ${s.name}`,
      })),
    ),
    [categories],
  )

  const allSizesSelected = form.availableSizes.length === ALL_SIZES.length

  const toggleSize = (size: number) => {
    setForm((f) => ({
      ...f,
      availableSizes: f.availableSizes.includes(size)
        ? f.availableSizes.filter((s) => s !== size)
        : [...f.availableSizes, size].sort((a, b) => a - b),
    }))
  }

  const toggleAllSizes = () => {
    setForm((f) => ({
      ...f,
      availableSizes: allSizesSelected ? [] : [...ALL_SIZES],
    }))
  }

  const setImageSlot = (slot: number, file: File | null) => {
    setImageFiles((prev) => {
      const next = [...prev]
      next[slot] = file
      return next
    })
  }

  const resetForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setImageFiles([null, null, null, null, null])
    setPriceError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return

    const price = Number(form.price)
    if (!price || price <= 0) {
      setPriceError('El precio debe ser mayor a 0.')
      return
    }
    setPriceError('')

    const payload = {
      name: form.name,
      code: form.code,
      price,
      stock: Number(form.stock),
      availableSizes: form.availableSizes,
      isActive: form.isActive,
      color: form.color || null,
      description: form.description || null,
      subCategoryId: form.subCategoryId === '' ? null : Number(form.subCategoryId),
    }
    try {
      let product: ProductDto
      if (editingId) {
        product = await catalogApi.updateProduct(editingId, payload, token)
      } else {
        product = await catalogApi.createProduct(payload, token)
      }
      for (let slot = 0; slot < 5; slot++) {
        if (imageFiles[slot]) {
          await catalogApi.uploadProductImage(product.id, imageFiles[slot]!, token, slot + 1)
        }
      }
      resetForm()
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
      color: p.color ?? '',
      description: p.description ?? '',
      price: p.price,
      stock: p.stock,
      availableSizes: [...p.availableSizes],
      isActive: p.isActive,
      subCategoryId: p.subCategoryId ?? '',
    })
    setImageFiles([null, null, null, null, null])
    setPriceError('')
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar producto?')) return
    await catalogApi.deleteProduct(id, token)
    load()
  }

  return (
    <div>
      <h1>Productos</h1>
      <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Nombre</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Código</label>
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Color</label>
            <input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
          </div>
        </div>
        <div className="form-group">
          <label>Descripción</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />
        </div>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Subcategoría (opcional)</label>
            <select
              value={form.subCategoryId === '' ? '' : String(form.subCategoryId)}
              onChange={(e) =>
                setForm({
                  ...form,
                  subCategoryId: e.target.value === '' ? '' : Number(e.target.value),
                })
              }
            >
              <option value="">Sin subcategoría</option>
              {subOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Precio</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.price || ''}
              onChange={(e) => {
                setForm({ ...form, price: Number(e.target.value) })
                if (priceError) setPriceError('')
              }}
              required
            />
            {priceError && <p className="error-msg">{priceError}</p>}
          </div>
          <div className="form-group">
            <label>Stock</label>
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required />
          </div>
          <div className="form-group form-group--checkbox">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              <span>Activo</span>
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>Talles disponibles</label>
          <div className="admin-sizes">
            {ALL_SIZES.map((size) => (
              <label key={size} className="admin-sizes__chip">
                <input
                  type="checkbox"
                  checked={form.availableSizes.includes(size)}
                  onChange={() => toggleSize(size)}
                />
                {size}
              </label>
            ))}
            <button type="button" className="btn btn-outline admin-sizes__all" onClick={toggleAllSizes}>
              {allSizesSelected ? 'Quitar todos' : 'Seleccionar todos'}
            </button>
          </div>
        </div>

        <div className="admin-form__row">
          {[0, 1, 2, 3, 4].map((slot) => (
            <div className="form-group admin-image-slot" key={slot}>
              <label>Imagen {slot + 1}</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageSlot(slot, e.target.files?.[0] ?? null)}
              />
              {imagePreviews[slot] ? (
                <img src={imagePreviews[slot]!} alt={`Vista previa ${slot + 1}`} className="admin-image-preview" />
              ) : (
                <div className="admin-image-preview admin-image-preview--empty">Sin imagen</div>
              )}
            </div>
          ))}
        </div>

        <div className="admin-form__actions">
          <button type="submit" className="btn btn-primary admin-form__submit">
            {editingId ? 'Actualizar' : 'Crear'} producto
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={resetForm}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <table className="admin-table">
        <thead>
          <tr>
            <th>Img</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Color</th>
            <th>Talles</th>
            <th>Precio</th>
            <th>Stock</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td><img src={imageUrl(p.imageUrl)} alt="" className="admin-thumb" /></td>
              <td>{p.name}<br /><small>{p.code}</small></td>
              <td>
                {p.categoryName || p.subCategoryName
                  ? `${p.categoryName ?? ''}${p.subCategoryName ? ` / ${p.subCategoryName}` : ''}`
                  : '—'}
              </td>
              <td>{p.color ?? '—'}</td>
              <td>{p.availableSizes.join(', ') || '—'}</td>
              <td>{p.price}</td>
              <td>{p.stock}</td>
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
