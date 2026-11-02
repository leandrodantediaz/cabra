import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { cartLineKey, type CartItem, type ProductDto } from '../types'
import { cartMessage, openWhatsApp } from '../utils/whatsapp'

const STORAGE_KEY = 'cabra_cart'

interface CartContextValue {
  items: CartItem[]
  count: number
  subtotal: number
  addItem: (product: ProductDto, quantity?: number, color?: string | null) => void
  removeItem: (productId: number, color?: string | null) => void
  updateQuantity: (productId: number, quantity: number, color?: string | null) => void
  clear: () => void
  checkoutWhatsApp: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function sameLine(item: CartItem, productId: number, color?: string | null) {
  return cartLineKey(item.productId, item.color) === cartLineKey(productId, color)
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        setItems(JSON.parse(raw))
      } catch {
        localStorage.removeItem(STORAGE_KEY)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = useCallback((product: ProductDto, quantity = 1, color?: string | null) => {
    const selectedColor = color?.trim() || null
    setItems((prev) => {
      const existing = prev.find((i) => sameLine(i, product.id, selectedColor))
      if (existing) {
        return prev.map((i) =>
          sameLine(i, product.id, selectedColor)
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        )
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          code: product.code,
          quantity,
          unitPrice: product.finalPrice,
          imageUrl: product.imageUrl,
          color: selectedColor,
        },
      ]
    })
  }, [])

  const removeItem = useCallback((productId: number, color?: string | null) => {
    setItems((prev) => prev.filter((i) => !sameLine(i, productId, color)))
  }, [])

  const updateQuantity = useCallback((productId: number, quantity: number, color?: string | null) => {
    if (quantity < 1) {
      setItems((prev) => prev.filter((i) => !sameLine(i, productId, color)))
      return
    }
    setItems((prev) =>
      prev.map((i) => (sameLine(i, productId, color) ? { ...i, quantity } : i)),
    )
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const checkoutWhatsApp = useCallback(() => {
    if (items.length === 0) return
    openWhatsApp(cartMessage(items))
  }, [items])

  const subtotal = useMemo(
    () => items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
    [items],
  )

  const count = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items])

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      addItem,
      removeItem,
      updateQuantity,
      clear,
      checkoutWhatsApp,
    }),
    [items, count, subtotal, addItem, removeItem, updateQuantity, clear, checkoutWhatsApp],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
