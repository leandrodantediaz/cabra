import { apiFetch } from './client'
import type { ContactMessageDto, OfferDto, ProductDto } from '../types'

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
