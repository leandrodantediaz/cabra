import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AdminRoute() {
  const { user, loading, isAdmin } = useAuth()

  if (loading) return <div className="loading-screen">Cargando...</div>
  if (!user || !isAdmin) return <Navigate to="/login" replace />

  return <Outlet />
}
