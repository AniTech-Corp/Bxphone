'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { PHONE_PRODUCTS, type PhoneProduct } from '@/data/products'
import { CartDrawer } from './CartDrawer'
import { WishlistDrawer } from './WishlistDrawer'

export interface CartItem {
  product: PhoneProduct
  quantity: number
}

interface StoredCartItem {
  productId: string
  quantity: number
}

interface ShopContextValue {
  cart: CartItem[]
  cartCount: number
  cartSubtotal: number
  wishlist: string[]
  isCartOpen: boolean
  isWishlistOpen: boolean
  setCartOpen: (open: boolean) => void
  setWishlistOpen: (open: boolean) => void
  addToCart: (product: PhoneProduct, qty?: number) => void
  updateCartQty: (productId: string, qty: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  toggleWishlist: (productId: string) => void
  toastMessage: string | null
  clearToast: () => void
}

const CART_STORAGE_KEY = 'bexphone_cart_v1'
const WISHLIST_STORAGE_KEY = 'bexphone_wishlist_v1'

const ShopContext = createContext<ShopContextValue | null>(null)

export const ShopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [isCartOpen, setCartOpen] = useState(false)
  const [isWishlistOpen, setWishlistOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    try {
      const rawCart = window.localStorage.getItem(CART_STORAGE_KEY)
      if (rawCart) {
        const parsed = JSON.parse(rawCart) as StoredCartItem[]
        if (Array.isArray(parsed)) {
          const restored: CartItem[] = []
          for (const entry of parsed) {
            const product = PHONE_PRODUCTS.find((p) => p.id === entry.productId)
            if (product && entry.quantity > 0) {
              restored.push({ product, quantity: Math.min(20, Math.round(entry.quantity)) })
            }
          }
          setCart(restored)
        }
      }
      const rawWish = window.localStorage.getItem(WISHLIST_STORAGE_KEY)
      if (rawWish) {
        const parsedWish = JSON.parse(rawWish) as string[]
        if (Array.isArray(parsedWish)) {
          setWishlist(parsedWish.filter((id) => typeof id === 'string'))
        }
      }
    } catch {
      // Abaikan bila localStorage tidak tersedia.
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      const serialized: StoredCartItem[] = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }))
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(serialized))
    } catch {
      // Abaikan quota error.
    }
  }, [cart, hydrated])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist))
    } catch {
      // Abaikan quota error.
    }
  }, [wishlist, hydrated])

  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const addToCart = useCallback((product: PhoneProduct, qty = 1) => {
    const safeQty = Math.max(1, Math.min(20, Math.round(qty)))
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(20, item.quantity + safeQty) }
            : item,
        )
      }
      return [...prev, { product, quantity: safeQty }]
    })
    setToastMessage(`${product.model} ditambahkan ke keranjang`)
  }, [])

  const updateCartQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId))
      return
    }
    const clamped = Math.min(20, Math.round(qty))
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: clamped } : item)),
    )
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId))
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId)
      const product = PHONE_PRODUCTS.find((p) => p.id === productId)
      if (product) {
        setToastMessage(
          exists
            ? `${product.model} dihapus dari favorit`
            : `${product.model} disimpan ke favorit`,
        )
      }
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    })
  }, [])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <ShopContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        wishlist,
        isCartOpen,
        isWishlistOpen,
        setCartOpen,
        setWishlistOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        toastMessage,
        clearToast: () => setToastMessage(null),
      }}
    >
      {children}
      <CartDrawer />
      <WishlistDrawer />
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[max(5rem,env(safe-area-inset-bottom))] left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-full border border-[#4A3B31] bg-[#211914] px-5 py-2.5 text-center text-xs font-medium text-[#FAF7F2] shadow-lg sm:bottom-6 sm:w-auto"
        >
          {toastMessage}
        </div>
      )}
    </ShopContext.Provider>
  )
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext)
  if (!ctx) {
    throw new Error('useShop harus dipakai di dalam ShopProvider')
  }
  return ctx
}
