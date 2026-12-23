'use client'

import { createContext, useContext } from 'react'
import type { Product } from '@/lib/products'

const Ctx = createContext<Product[]>([])
export const useProductos = () => useContext(Ctx)

export function ProductosProvider({ productos, children }: { productos: Product[]; children: React.ReactNode }) {
  return <Ctx.Provider value={productos}>{children}</Ctx.Provider>
}
