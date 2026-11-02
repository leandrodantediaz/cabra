import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'

export function AdminDashboard() {
  const { token } = useAuth()
  const [stats, setStats] = useState({ categories: 0, products: 0 })

  useEffect(() => {
    if (!token) return
    Promise.all([
      catalogApi.getCategories(),
      catalogApi.getProducts({ includeInactive: true }, token),
    ]).then(([cats, prods]) => {
      setStats({ categories: cats.length, products: prods.length })
    })
  }, [token])

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div className="admin-stat-card">
          <span>Categorías</span>
          <strong>{stats.categories}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Productos</span>
          <strong>{stats.products}</strong>
        </div>
      </div>
    </div>
  )
}
