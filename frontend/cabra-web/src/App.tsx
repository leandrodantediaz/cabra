import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { AdminRoute } from './components/ProtectedRoute'
import { ShopLayout } from './layouts/ShopLayout'
import { AdminLayout } from './layouts/AdminLayout'
import { HomePage } from './pages/HomePage'
import { OffersPage } from './pages/OffersPage'
import { CategoryPage } from './pages/CategoryPage'
import { ProductPage } from './pages/ProductPage'
import { SearchPage } from './pages/SearchPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { AdminDashboard } from './pages/admin/AdminDashboard'
import { AdminCategories } from './pages/admin/AdminCategories'
import { AdminSubCategories } from './pages/admin/AdminSubCategories'
import { AdminProducts } from './pages/admin/AdminProducts'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<ShopLayout />}>
              <Route index element={<HomePage />} />
              <Route path="ofertas" element={<OffersPage />} />
              <Route path="categoria/:slug" element={<CategoryPage />} />
              <Route path="producto/:id" element={<ProductPage />} />
              <Route path="buscar" element={<SearchPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="registro" element={<RegisterPage />} />
            </Route>

            <Route element={<AdminRoute />}>
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="categorias" element={<AdminCategories />} />
                <Route path="subcategorias" element={<AdminSubCategories />} />
                <Route path="productos" element={<AdminProducts />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  )
}
