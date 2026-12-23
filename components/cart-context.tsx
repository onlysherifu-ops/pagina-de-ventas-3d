'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { type Product } from '@/lib/products'
import { useProductos } from './productos-context'

export const MAX_POR_PRODUCTO = 20

type CartLine = { product: Product; cantidad: number }

type CartContextValue = {
  lines: CartLine[]
  totalUnidades: number
  subtotal: number
  isOpen: boolean
  setOpen: (open: boolean) => void
  add: (id: string) => void
  setCantidad: (id: string, cantidad: number) => void
  remove: (id: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'ilyon3d-carrito'

export function CartProvider({ children }: { children: React.ReactNode }) {
  const PRODUCTOS = useProductos()
  const [items, setItems] = useState<Record<string, number>>({})
  const [isOpen, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setItems(JSON.parse(saved))
    } catch {}
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, loaded])

  const setCantidad = useCallback((id: string, cantidad: number) => {
    setItems((prev) => {
      const next = { ...prev }
      if (cantidad < 1) delete next[id]
      else next[id] = Math.min(cantidad, MAX_POR_PRODUCTO)
      return next
    })
  }, [])

  const add = useCallback((id: string) => {
    setItems((prev) => ({ ...prev, [id]: Math.min((prev[id] ?? 0) + 1, MAX_POR_PRODUCTO) }))
  }, [])

  const remove = useCallback((id: string) => setCantidad(id, 0), [setCantidad])
  const clear = useCallback(() => setItems({}), [])

  const value = useMemo(() => {
    const lines = PRODUCTOS.filter((p) => items[p.id]).map((product) => ({
      product,
      cantidad: items[product.id],
    }))
    return {
      lines,
      totalUnidades: lines.reduce((s, l) => s + l.cantidad, 0),
      subtotal: lines.reduce((s, l) => s + l.cantidad * l.product.precio, 0),
      isOpen,
      setOpen,
      add,
      setCantidad,
      remove,
      clear,
    }
  }, [PRODUCTOS, items, isOpen, add, setCantidad, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
