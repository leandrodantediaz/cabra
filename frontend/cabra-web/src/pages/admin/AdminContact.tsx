import { useEffect, useState } from 'react'
import { catalogApi } from '../../api/catalog'
import { useAuth } from '../../context/AuthContext'
import type { ContactMessageDto } from '../../types'
import './AdminTables.css'

export function AdminContact() {
  const { token } = useAuth()
  const [messages, setMessages] = useState<ContactMessageDto[]>([])

  const load = () => {
    if (!token) return
    catalogApi.getContactMessages(token).then(setMessages)
  }

  useEffect(() => { load() }, [token])

  const markRead = async (id: number) => {
    if (!token) return
    await catalogApi.markContactRead(id, token)
    load()
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('¿Eliminar mensaje?')) return
    await catalogApi.deleteContactMessage(id, token)
    load()
  }

  return (
    <div>
      <h1>Mensajes de contacto</h1>
      {messages.length === 0 ? (
        <p>No hay mensajes todavía.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Mensaje</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {messages.map((m) => (
              <tr key={m.id} style={{ fontWeight: m.isRead ? 'normal' : 600 }}>
                <td>{new Date(m.createdAt).toLocaleString('es-AR')}</td>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.phone ?? '—'}</td>
                <td style={{ maxWidth: 280, whiteSpace: 'pre-wrap' }}>{m.message}</td>
                <td className="admin-table__actions">
                  {!m.isRead && (
                    <button type="button" onClick={() => markRead(m.id)}>Marcar leído</button>
                  )}
                  <button type="button" className="danger" onClick={() => handleDelete(m.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
