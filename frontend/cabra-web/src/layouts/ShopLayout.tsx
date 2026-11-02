import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import { CartDrawer } from '../components/CartDrawer'
import { WhatsAppFab } from '../components/WhatsAppFab'
import { ShopFooter } from '../components/ShopFooter'
import './ShopLayout.css'

export function ShopLayout() {
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout, isAdmin } = useAuth()
  const { count, subtotal } = useCart()

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="shop">
      <div className="shop-topbar">
        <div className="container shop-topbar__inner">
          <span>Cabra — Tienda online</span>
          {user ? (
            <span className="shop-topbar__user">
              Hola, {user.fullName}
              {isAdmin && (
                <>
                  {' '}| <Link to="/admin" className="shop-topbar__link">Panel admin</Link>
                </>
              )}
              {' '}| <button type="button" className="shop-topbar__link-btn" onClick={logout}>Salir</button>
            </span>
          ) : (
            <div className="shop-topbar__auth">
              <Link to="/login" className="shop-btn shop-btn--ghost shop-btn--sm">Entrá</Link>
              <Link to="/registro" className="shop-btn shop-btn--white shop-btn--sm">Registrate</Link>
            </div>
          )}
        </div>
      </div>

      <header className="shop-header">
        <div className="container shop-header__main">
          <div className="shop-header__spacer" />

          <Link to="/" className="shop-logo">
            <img src="/logo.jpeg" alt="Cabra" />
          </Link>

          <div className="shop-actions">
            <button
              type="button"
              className="shop-btn shop-btn--ghost shop-btn--cart shop-btn--cart-full"
              onClick={() => setCartOpen(true)}
            >
              🛒 Carrito ({count}) {formatPrice(subtotal)}
            </button>
            <button
              type="button"
              className="shop-cart-icon"
              onClick={() => setCartOpen(true)}
              aria-label={`Carrito (${count})`}
            >
              <span className="shop-cart-icon__emoji" aria-hidden>🛒</span>
              {count > 0 && <span className="shop-cart-icon__badge">{count}</span>}
            </button>
            <button
              type="button"
              className="shop-hamburger"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menú"
            >
              ☰
            </button>
          </div>
        </div>

        <nav className={`shop-nav ${menuOpen ? 'shop-nav--open' : ''}`}>
          <div className="container shop-nav__inner">
            <button
              type="button"
              className="shop-nav__cart"
              onClick={() => { setCartOpen(true); closeMenu() }}
            >
              🛒 Ver carrito ({count}) — {formatPrice(subtotal)}
            </button>
            <NavLink to="/" end onClick={closeMenu}>Inicio</NavLink>
            <NavLink to="/ofertas" onClick={closeMenu}>Ofertas</NavLink>
            <NavLink to="/productos" onClick={closeMenu}>Productos</NavLink>
            <NavLink to="/guia-de-talles" onClick={closeMenu}>Guía de talles</NavLink>
            <NavLink to="/contacto" onClick={closeMenu}>Contacto</NavLink>
          </div>
        </nav>
      </header>

      <main className="shop-main">
        <Outlet />
      </main>

      <ShopFooter />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <WhatsAppFab />
    </div>
  )
}
