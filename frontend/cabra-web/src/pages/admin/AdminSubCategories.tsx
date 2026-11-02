import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'
import type { CategoryDto, SubCategoryDto } from '../../types'
import './AdminTables.css'

export function AdminSubCategories() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [subs, setSubs] = useState<SubCategoryDto[]>([])
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState<number>(0)
  const [editingId, setEditingId] = useState<number | null>(null)

  const load = () => {
    catalogApi.getCategories().then((cats) => {
      setCategories(cats)
      if (!categoryId && cats[0]) setCategoryId(cats[0].id)
    })
    catalogApi.getSubCategories().then(setSubs)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !name.trim() || !categoryId) return
    try {
      if (editingId) {
        await catalogApi.updateSubCategory(editingId, name.trim(), categoryId, token)
      } else {
        await catalogApi.createSubCategory(name.trim(), categoryId, token)
      }
      setName('')
      setEditingId(null)
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error')
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar subcategoría?')) return
    try {
      await catalogApi.deleteSubCategory(id, token)
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'No se pudo eliminar')
    }
  }

  return (
    <div>
      <h1 className="page-title">Subcategorías</h1>
      <form className="admin-form-inline" onSubmit={handleSubmit}>
        <select value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))} required>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} required />
        <button type="submit" className="btn btn-primary">{editingId ? 'Guardar' : 'Agregar'}</button>
      </form>

      <table className="admin-table">
        <thead>
          <tr><th>Nombre</th><th>Categoría</th><th>Slug</th><th></th></tr>
        </thead>
        <tbody>
          {subs.map((s) => {
            const cat = categories.find((c) => c.id === s.categoryId)
            return (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{cat?.name}</td>
                <td>{s.slug}</td>
                <td className="admin-table__actions">
                  <button type="button" onClick={() => {
                    setEditingId(s.id)
                    setName(s.name)
                    setCategoryId(s.categoryId)
                  }}>Editar</button>
                  <button type="button" className="danger" onClick={() => handleDelete(s.id)}>Eliminar</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
