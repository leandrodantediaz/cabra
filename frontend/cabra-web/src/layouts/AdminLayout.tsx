import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './AdminLayout.css'

export function AdminLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="admin">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <img src="/logo.jpeg" alt="Cabra" />
          <span>Admin</span>
        </div>
        <nav>
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/productos">Productos</NavLink>
          <NavLink to="/admin/categorias">Categorías</NavLink>
          <NavLink to="/admin/videos">Videos inicio</NavLink>
          <NavLink to="/admin/redes">Redes y WhatsApp</NavLink>
          <NavLink to="/admin/ofertas">Ofertas</NavLink>
          <NavLink to="/admin/mensajes">Mensajes</NavLink>
        </nav>
        <div className="admin-sidebar__footer">
          <p>{user?.fullName}</p>
          <Link to="/">Ver tienda</Link>
          <button type="button" onClick={logout}>Salir</button>
        </div>
      </aside>
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  )
}
