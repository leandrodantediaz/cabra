import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { catalogApi } from '../api/catalog'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'
import type { CategoryDto } from '../types'
import { CartDrawer } from '../components/CartDrawer'
import { WhatsAppFab } from '../components/WhatsAppFab'
import { ShopFooter } from '../components/ShopFooter'
import './ShopLayout.css'

export function ShopLayout() {
  const [categories, setCategories] = useState<CategoryDto[]>([])
  const [search, setSearch] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const navigate = useNavigate()
  const { user, logout, isAdmin } = useAuth()
  const { count, subtotal } = useCart()

  useEffect(() => {
    catalogApi.getCategories().then(setCategories).catch(console.error)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/buscar?q=${encodeURIComponent(search.trim())}`)
      setMenuOpen(false)
    }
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
          <form className="shop-search" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="¿Qué estás buscando?"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="shop-btn shop-btn--white shop-btn--search">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              Buscar
            </button>
          </form>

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
              onClick={() => { setCartOpen(true); setMenuOpen(false) }}
            >
              🛒 Ver carrito ({count}) — {formatPrice(subtotal)}
            </button>
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>Inicio</NavLink>
            <NavLink to="/ofertas" onClick={() => setMenuOpen(false)}>Ofertas</NavLink>
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="shop-nav__dropdown"
                onMouseEnter={() => setOpenDropdown(cat.slug)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <NavLink
                  to={`/categoria/${cat.slug}`}
                  onClick={() => { setMenuOpen(false); setOpenDropdown(null) }}
                >
                  {cat.name}
                </NavLink>
                {(openDropdown === cat.slug || menuOpen) && (
                  <div className="shop-nav__submenu">
                    <Link
                      to={`/categoria/${cat.slug}`}
                      onClick={() => { setMenuOpen(false); setOpenDropdown(null) }}
                    >
                      Ver todo
                    </Link>
                    {cat.subCategories.map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/categoria/${cat.slug}?sub=${sub.slug}`}
                        onClick={() => { setMenuOpen(false); setOpenDropdown(null) }}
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
