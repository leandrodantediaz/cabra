import { apiFetch } from './client'
import type { CategoryDto, ProductDto, SubCategoryDto } from '../types'

export const catalogApi = {
  getCategories: () => apiFetch<CategoryDto[]>('/api/categories'),

  getSubCategories: (categoryId?: number) => {
    const q = categoryId ? `?categoryId=${categoryId}` : ''
    return apiFetch<SubCategoryDto[]>(`/api/subcategories${q}`)
  },

  getProducts: (params: Record<string, string | boolean | undefined>, token?: string | null) => {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') search.set(k, String(v))
    })
    const qs = search.toString()
    return apiFetch<ProductDto[]>(`/api/products${qs ? `?${qs}` : ''}`, {}, token)
  },

  getOffers: () => apiFetch<ProductDto[]>('/api/products/offers'),

  getProduct: (id: number) => apiFetch<ProductDto>(`/api/products/${id}`),

  createCategory: (name: string, token: string) =>
    apiFetch<CategoryDto>('/api/categories', { method: 'POST', body: JSON.stringify({ name }) }, token),

  updateCategory: (id: number, name: string, token: string) =>
    apiFetch<CategoryDto>(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }, token),

  deleteCategory: (id: number, token: string) =>
    apiFetch<void>(`/api/categories/${id}`, { method: 'DELETE' }, token),

  createSubCategory: (name: string, categoryId: number, token: string) =>
    apiFetch<SubCategoryDto>('/api/subcategories', {
      method: 'POST',
      body: JSON.stringify({ name, categoryId }),
    }, token),

  updateSubCategory: (id: number, name: string, categoryId: number, token: string) =>
    apiFetch<SubCategoryDto>(`/api/subcategories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, categoryId }),
    }, token),

  deleteSubCategory: (id: number, token: string) =>
    apiFetch<void>(`/api/subcategories/${id}`, { method: 'DELETE' }, token),

  createProduct: (data: object, token: string) =>
    apiFetch<ProductDto>('/api/products', { method: 'POST', body: JSON.stringify(data) }, token),

  updateProduct: (id: number, data: object, token: string) =>
    apiFetch<ProductDto>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  deleteProduct: (id: number, token: string) =>
    apiFetch<void>(`/api/products/${id}`, { method: 'DELETE' }, token),

  uploadImage: (id: number, file: File, token: string, slot = 1) => {
    const form = new FormData()
    form.append('file', file)
    return apiFetch<ProductDto>(`/api/products/${id}/image?slot=${slot}`, { method: 'POST', body: form }, token)
  },
}
