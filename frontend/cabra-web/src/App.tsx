import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { SettingsProvider } from './context/SettingsContext'
import { AdminRoute } from './components/ProtectedRoute'
import { ShopLayout } from './layouts/ShopLayout'
import { AdminLayout } from './layouts/AdminLayout'
import { HomePage } from './pages/HomePage'
import { OffersPage } from './pages/OffersPage'
import { ProductsPage } from './pages/ProductsPage'
import { ProductPage } from './pages/ProductPage'
import { SizeGuidePage } from './pages/SizeGuidePage'
import { ContactPage } from './pages/ContactPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminProducts } from './pages/admin/AdminProducts'
import { AdminOffers } from './pages/admin/AdminOffers'
import { AdminContact } from './pages/admin/AdminContact'
import { AdminCategories } from './pages/admin/AdminCategories'
import { AdminHomeMedia } from './pages/admin/AdminHomeMedia'
import { AdminSettings } from './pages/admin/AdminSettings'

export default function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<ShopLayout />}>
                <Route index element={<HomePage />} />
                <Route path="ofertas" element={<OffersPage />} />
                <Route path="productos" element={<ProductsPage />} />
                <Route path="producto/:id" element={<ProductPage />} />
                <Route path="guia-de-talles" element={<SizeGuidePage />} />
                <Route path="contacto" element={<ContactPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="registro" element={<RegisterPage />} />
              </Route>

              <Route element={<AdminRoute />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="productos" element={<AdminProducts />} />
                  <Route path="categorias" element={<AdminCategories />} />
                  <Route path="videos" element={<AdminHomeMedia />} />
                  <Route path="redes" element={<AdminSettings />} />
                  <Route path="ofertas" element={<AdminOffers />} />
                  <Route path="mensajes" element={<AdminContact />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}
