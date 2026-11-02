import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'

export function AdminDashboard() {
  const { token } = useAuth()
  const [productCount, setProductCount] = useState(0)
  const [offerCount, setOfferCount] = useState(0)
  const [messageCount, setMessageCount] = useState(0)
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!token) return
    Promise.all([
      catalogApi.getProducts({ includeInactive: true }, token),
      catalogApi.getOffers(true, token),
      catalogApi.getContactMessages(token),
    ]).then(([products, offers, messages]) => {
      setProductCount(products.length)
      setOfferCount(offers.length)
      setMessageCount(messages.length)
      setUnread(messages.filter((m) => !m.isRead).length)
    }).catch(console.error)
  }, [token])

  return (
    <div>
      <h1>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem', marginTop: '1.5rem' }}>
        <Link to="/admin/productos" className="admin-stat">
          <strong>{productCount}</strong>
          <span>Productos</span>
        </Link>
        <Link to="/admin/ofertas" className="admin-stat">
          <strong>{offerCount}</strong>
          <span>Ofertas</span>
        </Link>
        <Link to="/admin/mensajes" className="admin-stat">
          <strong>{messageCount}</strong>
          <span>Mensajes {unread > 0 ? `(${unread} nuevos)` : ''}</span>
        </Link>
      </div>
    </div>
  )
}
