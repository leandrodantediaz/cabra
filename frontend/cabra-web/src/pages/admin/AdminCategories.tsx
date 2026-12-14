import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'
import type { CategoryDto, SubCategoryDto } from '../../types'
import './AdminTables.css'

const emptyCat = { name: '', sortOrder: 0, isActive: true }
const emptySub = { name: '', categoryId: 0, sortOrder: 0, isActive: true }

export function AdminCategories() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [catForm, setCatForm] = useState(emptyCat)
  const [editingCatId, setEditingCatId] = useState<number | null>(null)
  const [subForm, setSubForm] = useState(emptySub)
  const [editingSubId, setEditingSubId] = useState<number | null>(null)

  const load = () => {
    if (!token) return
    catalogApi.getCategories(true, token).then(setCategories)
  }

  useEffect(() => { load() }, [token])

  const resetCat = () => {
    setEditingCatId(null)
    setCatForm(emptyCat)
  }

  const resetSub = () => {
    setEditingSubId(null)
    setSubForm({ ...emptySub, categoryId: categories[0]?.id ?? 0 })
  }

  useEffect(() => {
    if (!subForm.categoryId && categories[0]) {
      setSubForm((f) => ({ ...f, categoryId: categories[0].id }))
    }
  }, [categories, subForm.categoryId])

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    try {
      if (editingCatId) await catalogApi.updateCategory(editingCatId, catForm, token)
      else await catalogApi.createCategory(catForm, token)
      resetCat()
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al guardar categoría')
    }
  }

  const saveSubCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !subForm.categoryId) {
      alert('Elegí una categoría')
      return
    }
    try {
      if (editingSubId) await catalogApi.updateSubCategory(editingSubId, subForm, token)
      else await catalogApi.createSubCategory(subForm, token)
      resetSub()
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error al guardar subcategoría')
    }
  }

  const startEditCat = (c: CategoryDto) => {
    setEditingCatId(c.id)
    setCatForm({ name: c.name, sortOrder: c.sortOrder, isActive: c.isActive })
  }

  const startEditSub = (s: SubCategoryDto) => {
    setEditingSubId(s.id)
    setSubForm({
      name: s.name,
      categoryId: s.categoryId,
      sortOrder: s.sortOrder,
      isActive: s.isActive,
    })
  }

  const deleteCat = async (id: number) => {
    if (!token || !confirm('¿Eliminar categoría y sus subcategorías?')) return
    await catalogApi.deleteCategory(id, token)
    load()
  }

  const deleteSub = async (id: number) => {
    if (!token || !confirm('¿Eliminar subcategoría?')) return
    await catalogApi.deleteSubCategory(id, token)
    load()
  }

  return (
    <div>
      <h1>Categorías y subcategorías</h1>

      <h2 style={{ marginTop: '1.5rem', fontSize: '1.1rem' }}>Categoría</h2>
      <form className="admin-form" onSubmit={saveCategory}>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Nombre</label>
            <input value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Orden</label>
            <input type="number" value={catForm.sortOrder} onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })} />
          </div>
          <div className="form-group form-group--checkbox">
            <label className="admin-checkbox">
              <input type="checkbox" checked={catForm.isActive} onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })} />
              <span>Activa</span>
            </label>
          </div>
        </div>
        <div className="admin-form__actions">
          <button type="submit" className="btn btn-primary">{editingCatId ? 'Actualizar' : 'Crear'} categoría</button>
          {editingCatId && <button type="button" className="btn btn-outline" onClick={resetCat}>Cancelar</button>}
        </div>
      </form>

      <h2 style={{ marginTop: '2rem', fontSize: '1.1rem' }}>Subcategoría</h2>
      <form className="admin-form" onSubmit={saveSubCategory}>
        <div className="admin-form__row">
          <div className="form-group">
            <label>Categoría</label>
            <select
              value={subForm.categoryId || ''}
              onChange={(e) => setSubForm({ ...subForm, categoryId: Number(e.target.value) })}
              required
            >
              <option value="">Seleccionar…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Nombre</label>
            <input value={subForm.name} onChange={(e) => setSubForm({ ...subForm, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label>Orden</label>
            <input type="number" value={subForm.sortOrder} onChange={(e) => setSubForm({ ...subForm, sortOrder: Number(e.target.value) })} />
          </div>
          <div className="form-group form-group--checkbox">
            <label className="admin-checkbox">
              <input type="checkbox" checked={subForm.isActive} onChange={(e) => setSubForm({ ...subForm, isActive: e.target.checked })} />
              <span>Activa</span>
            </label>
          </div>
        </div>
        <div className="admin-form__actions">
          <button type="submit" className="btn btn-primary">{editingSubId ? 'Actualizar' : 'Crear'} subcategoría</button>
          {editingSubId && <button type="button" className="btn btn-outline" onClick={resetSub}>Cancelar</button>}
        </div>
      </form>

      <table className="admin-table" style={{ marginTop: '2rem' }}>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Subcategorías</th>
            <th>Orden</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>
                <strong>{c.name}</strong>
                <br /><small>{c.slug}</small>
              </td>
              <td>
                {c.subCategories.length === 0 ? '—' : (
                  <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                    {c.subCategories.map((s) => (
                      <li key={s.id} style={{ marginBottom: '0.35rem' }}>
                        {s.name} {!s.isActive && <em>(inactiva)</em>}
                        {' '}
                        <button type="button" onClick={() => startEditSub(s)}>Editar</button>
                        {' '}
                        <button type="button" className="danger" onClick={() => deleteSub(s.id)}>Eliminar</button>
                      </li>
                    ))}
                  </ul>
                )}
              </td>
              <td>{c.sortOrder}</td>
              <td>{c.isActive ? 'Activa' : 'Inactiva'}</td>
              <td className="admin-table__actions">
                <button type="button" onClick={() => startEditCat(c)}>Editar</button>
                <button type="button" className="danger" onClick={() => deleteCat(c.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
