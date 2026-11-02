import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'
import type { CategoryDto } from '../../types'
import './AdminTables.css'

export function AdminCategories() {
  const { token } = useAuth()
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState('')

  const load = () => catalogApi.getCategories().then(setCategories)

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !name.trim()) return
    setError('')
    try {
      if (editingId) {
        await catalogApi.updateCategory(editingId, name.trim(), token)
      } else {
        await catalogApi.createCategory(name.trim(), token)
      }
      setName('')
      setEditingId(null)
      load()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error')
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar categoría?')) return
    try {
      await catalogApi.deleteCategory(id, token)
      load()
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'No se pudo eliminar')
    }
  }

  return (
    <div>
      <h1 className="page-title">Categorías</h1>
      <form className="admin-form-inline" onSubmit={handleSubmit}>
        <input
          placeholder={editingId ? 'Editar nombre' : 'Nueva categoría'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary">
          {editingId ? 'Guardar' : 'Agregar'}
        </button>
        {editingId && (
          <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setName('') }}>
            Cancelar
          </button>
        )}
      </form>
      {error && <p className="error-msg">{error}</p>}

      <table className="admin-table">
        <thead>
          <tr><th>Nombre</th><th>Slug</th><th>Subcategorías</th><th></th></tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.slug}</td>
              <td>{c.subCategories.length}</td>
              <td className="admin-table__actions">
                <button type="button" onClick={() => { setEditingId(c.id); setName(c.name) }}>Editar</button>
                <button type="button" className="danger" onClick={() => handleDelete(c.id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
