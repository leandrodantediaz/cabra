import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import { imageUrl } from '../api/client'
import { cartLineKey } from '../types'
import './CartDrawer.css'

interface Props {
  open: boolean
  onClose: () => void
}

export function CartDrawer({ open, onClose }: Props) {
  const { items, subtotal, removeItem, updateQuantity, checkoutWhatsApp } = useCart()

  return (
    <>
      {open && <div className="cart-overlay" onClick={onClose} aria-hidden />}
      <aside className={`cart-drawer ${open ? 'cart-drawer--open' : ''}`}>
        <header className="cart-drawer__header">
          <h2>Carrito de compras</h2>
          <button type="button" className="cart-drawer__close" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </header>

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <p className="cart-drawer__empty">Tu carrito está vacío</p>
          ) : (
            items.map((item) => (
              <div key={cartLineKey(item.productId, item.size, item.color)} className="cart-item">
                <img src={imageUrl(item.imageUrl)} alt="" className="cart-item__img" />
                <div className="cart-item__info">
                  <button
                    type="button"
                    className="cart-item__remove"
                    onClick={() => removeItem(item.productId, item.size, item.color)}
                  >
                    Eliminar
                  </button>
                  <p className="cart-item__name">
                    {item.name} (Cod {item.code})
                  </p>
                  {item.color && (
                    <p className="cart-item__color">Color: {item.color}</p>
                  )}
                  {item.size != null && (
                    <p className="cart-item__color">Talle: {item.size}</p>
                  )}
                  <p className="cart-item__price">{formatPrice(item.unitPrice)}</p>
                  <div className="cart-item__qty">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1, item.size, item.color)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1, item.size, item.color)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <footer className="cart-drawer__footer">
            <div className="cart-drawer__totals">
              <p>Subtotal: <strong>{formatPrice(subtotal)}</strong></p>
              <p className="cart-drawer__total">TOTAL: {formatPrice(subtotal)}</p>
            </div>
            <button type="button" className="btn btn-primary cart-drawer__checkout" onClick={checkoutWhatsApp}>
              Finalizar por WhatsApp
            </button>
            <Link to="/productos" className="cart-drawer__more" onClick={onClose}>
              Ver más productos
            </Link>
          </footer>
        )}
      </aside>
    </>
  )
}
