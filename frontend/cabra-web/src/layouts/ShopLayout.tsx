import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useSearchParams } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useSettings } from '../context/SettingsContext'
import { formatPrice } from '../utils/format'
import { setWhatsAppNumber } from '../utils/whatsapp'
import { CartDrawer } from '../components/CartDrawer'
import { WhatsAppFab } from '../components/WhatsAppFab'
import { ShopFooter } from '../components/ShopFooter'
import type { CategoryDto } from '../types'
import './ShopLayout.css'

export function ShopLayout() {
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openCatId, setOpenCatId] = useState<number | null>(null)
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [searchParams] = useSearchParams()
  const { user, logout, isAdmin } = useAuth()
  const { count, subtotal } = useCart()
  const { settings } = useSettings()

  const activeCategory = searchParams.get('category')
  const activeSubcategory = searchParams.get('subcategory')

  useEffect(() => {
    setWhatsAppNumber(settings.whatsAppNumber)
  }, [settings.whatsAppNumber])

  useEffect(() => {
    catalogApi.getCategories().then(setCategories).catch(console.error)
  }, [])

  const closeMenu = () => {
    setMenuOpen(false)
    setOpenCatId(null)
  }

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
            <NavLink to="/guia-de-talles" onClick={closeMenu}>Guía de talles</NavLink>
            <NavLink to="/contacto" onClick={closeMenu}>Contacto</NavLink>

            {categories.map((cat) => (
              <div
                key={cat.id}
                className={`shop-nav__dropdown ${openCatId === cat.id ? 'shop-nav__dropdown--open' : ''}`}
                onMouseEnter={() => setOpenCatId(cat.id)}
                onMouseLeave={() => setOpenCatId((id) => (id === cat.id ? null : id))}
              >
                <Link
                  to={`/productos?category=${encodeURIComponent(cat.slug)}`}
                  className={activeCategory === cat.slug ? 'active' : undefined}
                  onClick={(e) => {
                    if (window.matchMedia('(max-width: 900px)').matches && cat.subCategories.length > 0) {
                      e.preventDefault()
                      setOpenCatId((id) => (id === cat.id ? null : cat.id))
                      return
                    }
                    closeMenu()
                  }}
                >
                  {cat.name}
                </Link>
                {cat.subCategories.length > 0 && (
                  <div className="shop-nav__submenu">
                    {cat.subCategories.map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/productos?category=${encodeURIComponent(cat.slug)}&subcategory=${encodeURIComponent(sub.slug)}`}
                        className={
                          activeCategory === cat.slug && activeSubcategory === sub.slug
                            ? 'active'
                            : undefined
                        }
                        onClick={closeMenu}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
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
