'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check, Plus } from 'lucide-react'
import { formatoCLP } from '@/lib/products'
import { useProductos } from './productos-context'
import { useCart } from './cart-context'
import { cn } from '@/lib/utils'

export function Catalog() {
  const PRODUCTOS = useProductos()
  const CATEGORIAS = ['Todos', ...new Set(PRODUCTOS.map((p) => p.categoria))]
  const [categoria, setCategoria] = useState('Todos')
  const visibles = categoria === 'Todos' ? PRODUCTOS : PRODUCTOS.filter((p) => p.categoria === categoria)

  return (
    <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-4xl">Catálogo</h2>
          <p className="text-muted-foreground">Precios por unidad. Colores a elección según stock de filamento.</p>
        </div>
        <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-2">
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={categoria === c}
              onClick={() => setCategoria(c)}
              className={cn(
                'rounded-full border-2 border-primary px-4 py-1.5 text-sm font-bold transition-colors',
                categoria === c ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-muted',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visibles.map((p) => (
          <ProductCard key={p.id} id={p.id} />
        ))}
      </ul>
    </section>
  )
}

function ProductCard({ id }: { id: string }) {
  const p = useProductos().find((x) => x.id === id)!
  const { add, lines } = useCart()
  const [foto, setFoto] = useState(p.foto)
  const fotos = [p.foto, ...(p.extras ?? [])]
  const enCarrito = lines.find((l) => l.product.id === id)?.cantidad ?? 0

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border-[3px] border-primary bg-card">
      <div className="relative aspect-square bg-accent">
        <Image src={fotos.includes(foto) ? foto : p.foto} alt={p.nombre} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
          {p.categoria}
        </span>
      </div>
      {fotos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-2">
          {fotos.map((url, i) => (
            <button key={url} type="button" onClick={() => setFoto(url)} aria-label={`Ver foto ${i + 1}`} aria-pressed={foto === url}
              className="relative size-14 shrink-0 overflow-hidden rounded-lg border-2 border-primary">
              <Image src={url} alt="" fill sizes="56px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-serif text-lg leading-snug">{p.nombre}</h3>
        <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{p.detalle}</p>
        <p className="mt-auto pt-2 text-2xl font-extrabold">{formatoCLP(p.precio)}</p>
        <button
          type="button"
          onClick={() => add(p.id)}
          className="flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-bold text-primary-foreground hover:bg-primary/90"
        >
          {enCarrito > 0 ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {enCarrito > 0 ? `Agregar otro (${enCarrito})` : 'Agregar al carrito'}
        </button>
      </div>
    </li>
  )
}
