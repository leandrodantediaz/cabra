import { apiFetch } from './client'
import type {
  CategoryDto,
  ContactMessageDto,
  HomeMediaDto,
  OfferDto,
  ProductDto,
  SiteSettingsDto,
  SubCategoryDto,
} from '../types'

export const catalogApi = {
  getProducts: (params: Record<string, string | boolean | undefined> = {}, token?: string | null) => {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') search.set(k, String(v))
    })
    const qs = search.toString()
    return apiFetch<ProductDto[]>(`/api/products${qs ? `?${qs}` : ''}`, {}, token)
  },

  getProduct: (id: number) => apiFetch<ProductDto>(`/api/products/${id}`),

  createProduct: (data: object, token: string) =>
    apiFetch<ProductDto>('/api/products', { method: 'POST', body: JSON.stringify(data) }, token),

  updateProduct: (id: number, data: object, token: string) =>
    apiFetch<ProductDto>(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  deleteProduct: (id: number, token: string) =>
    apiFetch<void>(`/api/products/${id}`, { method: 'DELETE' }, token),

  uploadProductImage: (id: number, file: File, token: string, slot = 1) => {
    const form = new FormData()
    form.append('file', file)
    return apiFetch<ProductDto>(`/api/products/${id}/image?slot=${slot}`, { method: 'POST', body: form }, token)
  },

  getCategories: (includeInactive = false, token?: string | null) => {
    const q = includeInactive ? '?includeInactive=true' : ''
    return apiFetch<CategoryDto[]>(`/api/categories${q}`, {}, token)
  },

  createCategory: (data: object, token: string) =>
    apiFetch<CategoryDto>('/api/categories', { method: 'POST', body: JSON.stringify(data) }, token),

  updateCategory: (id: number, data: object, token: string) =>
    apiFetch<CategoryDto>(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  deleteCategory: (id: number, token: string) =>
    apiFetch<void>(`/api/categories/${id}`, { method: 'DELETE' }, token),

  getSubCategories: (params: { categoryId?: number; includeInactive?: boolean } = {}, token?: string | null) => {
    const search = new URLSearchParams()
    if (params.categoryId) search.set('categoryId', String(params.categoryId))
    if (params.includeInactive) search.set('includeInactive', 'true')
    const qs = search.toString()
    return apiFetch<SubCategoryDto[]>(`/api/subcategories${qs ? `?${qs}` : ''}`, {}, token)
  },

  createSubCategory: (data: object, token: string) =>
    apiFetch<SubCategoryDto>('/api/subcategories', { method: 'POST', body: JSON.stringify(data) }, token),

  updateSubCategory: (id: number, data: object, token: string) =>
    apiFetch<SubCategoryDto>(`/api/subcategories/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  deleteSubCategory: (id: number, token: string) =>
    apiFetch<void>(`/api/subcategories/${id}`, { method: 'DELETE' }, token),

  getHomeMedia: (includeInactive = false, token?: string | null) => {
    const q = includeInactive ? '?includeInactive=true' : ''
    return apiFetch<HomeMediaDto[]>(`/api/homemedia${q}`, {}, token)
  },

  createHomeMedia: (data: object, token: string) =>
    apiFetch<HomeMediaDto>('/api/homemedia', { method: 'POST', body: JSON.stringify(data) }, token),

  updateHomeMedia: (id: number, data: object, token: string) =>
    apiFetch<HomeMediaDto>(`/api/homemedia/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  deleteHomeMedia: (id: number, token: string) =>
    apiFetch<void>(`/api/homemedia/${id}`, { method: 'DELETE' }, token),

  getSettings: () => apiFetch<SiteSettingsDto>('/api/settings'),

  updateSettings: (data: object, token: string) =>
    apiFetch<SiteSettingsDto>('/api/settings', { method: 'PUT', body: JSON.stringify(data) }, token),

  getOffers: (includeInactive = false, token?: string | null) => {
    const q = includeInactive ? '?includeInactive=true' : ''
    return apiFetch<OfferDto[]>(`/api/offers${q}`, {}, token)
  },

  createOffer: (data: object, token: string) =>
    apiFetch<OfferDto>('/api/offers', { method: 'POST', body: JSON.stringify(data) }, token),

  updateOffer: (id: number, data: object, token: string) =>
    apiFetch<OfferDto>(`/api/offers/${id}`, { method: 'PUT', body: JSON.stringify(data) }, token),

  deleteOffer: (id: number, token: string) =>
    apiFetch<void>(`/api/offers/${id}`, { method: 'DELETE' }, token),

  uploadOfferImage: (id: number, file: File, token: string) => {
    const form = new FormData()
    form.append('file', file)
    return apiFetch<OfferDto>(`/api/offers/${id}/image`, { method: 'POST', body: form }, token)
  },

  sendContact: (data: { name: string; email: string; phone?: string; message: string }) =>
    apiFetch<ContactMessageDto>('/api/contact', { method: 'POST', body: JSON.stringify(data) }),

  getContactMessages: (token: string) =>
    apiFetch<ContactMessageDto[]>('/api/contact', {}, token),

  markContactRead: (id: number, token: string) =>
    apiFetch<ContactMessageDto>(`/api/contact/${id}/read`, { method: 'PUT' }, token),

  deleteContactMessage: (id: number, token: string) =>
    apiFetch<void>(`/api/contact/${id}`, { method: 'DELETE' }, token),
}
