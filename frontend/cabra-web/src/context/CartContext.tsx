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
  addItem: (product: ProductDto, quantity?: number, size?: number | null) => void
  removeItem: (productId: number, size?: number | null, color?: string | null) => void
  updateQuantity: (productId: number, quantity: number, size?: number | null, color?: string | null) => void
  clear: () => void
  checkoutWhatsApp: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function sameLine(item: CartItem, productId: number, size?: number | null, color?: string | null) {
  return cartLineKey(item.productId, item.size, item.color) === cartLineKey(productId, size, color)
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

  const addItem = useCallback((product: ProductDto, quantity = 1, size?: number | null) => {
    const selectedSize = size ?? null
    const color = product.color?.trim() || null
    setItems((prev) => {
      const existing = prev.find((i) => sameLine(i, product.id, selectedSize, color))
      if (existing) {
        return prev.map((i) =>
          sameLine(i, product.id, selectedSize, color)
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
          unitPrice: product.price,
          imageUrl: product.imageUrl,
          color,
          size: selectedSize,
        },
      ]
    })
  }, [])

  const removeItem = useCallback((productId: number, size?: number | null, color?: string | null) => {
    setItems((prev) => prev.filter((i) => !sameLine(i, productId, size, color)))
  }, [])

  const updateQuantity = useCallback(
    (productId: number, quantity: number, size?: number | null, color?: string | null) => {
      if (quantity < 1) {
        setItems((prev) => prev.filter((i) => !sameLine(i, productId, size, color)))
        return
      }
      setItems((prev) =>
        prev.map((i) => (sameLine(i, productId, size, color) ? { ...i, quantity } : i)),
      )
    },
    [],
  )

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
