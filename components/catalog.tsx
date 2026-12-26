'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Check, Plus, Search, X } from 'lucide-react'
import { formatoCLP, type Product } from '@/lib/products'
import { useProductos } from './productos-context'
import { useCart } from './cart-context'
import { cn } from '@/lib/utils'

const POR_TANDA = 12
const TONOS: Record<string, string> = {
  negro: '#111', blanco: '#fff', gris: '#888', plateado: '#c0c0c0', dorado: '#d4af37',
  rojo: '#d32f2f', rosa: '#f48fb1', rosado: '#f48fb1', fucsia: '#e91e8c', naranja: '#f57c00', naranjo: '#f57c00',
  amarillo: '#fdd835', verde: '#388e3c', 'verde claro': '#8bc34a', celeste: '#81d4fa', turquesa: '#26c6da',
  azul: '#1565c0', violeta: '#7e57c2', morado: '#6a1b9a', lila: '#ce93d8', cafe: '#6d4c41', beige: '#e0c9a6',
  multicolor: 'linear-gradient(135deg, red, yellow, green, blue, violet)',
}
// Nombres sin acentos; si no está en la lista, muestra un cuadro rayado
const muestra = (c: string) =>
  TONOS[c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()] ??
  'repeating-linear-gradient(45deg, #ccc 0 3px, #fff 3px 6px)'
// Para que "lampara" encuentre "Lámpara"
const limpiar = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function Catalog() {
  const productos = useProductos()
  const categorias = ['Todos', ...new Set(productos.map((p) => p.categoria))]
  const [categoria, setCategoria] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')
  const [cuantos, setCuantos] = useState(POR_TANDA)
  const [abierto, setAbierto] = useState<Product | null>(null)

  const texto = limpiar(busqueda.trim())
  const filtrados = productos.filter(
    (p) =>
      (categoria === 'Todos' || p.categoria === categoria) &&
      limpiar(`${p.nombre} ${p.categoria} ${p.detalle}`).includes(texto),
  )

  function filtrar(c: string, b: string) {
    setCategoria(c)
    setBusqueda(b)
    setCuantos(POR_TANDA)
  }

  return (
    <section id="catalogo" className="mx-auto max-w-screen-2xl scroll-mt-20 px-4 py-12">
      <h2 className="font-serif text-4xl">Catálogo</h2>
      <p className="text-muted-foreground">Precios por unidad y al por mayor. Colores a elección según stock de filamento.</p>

      <div className="md:mt-6 md:grid md:grid-cols-[14rem_1fr] md:items-start md:gap-8">
      <div className="sticky top-[76px] z-20 -mx-4 mt-4 flex gap-2 bg-background px-4 py-3 md:top-[92px] md:mx-0 md:mt-0 md:max-h-[calc(100dvh-108px)] md:flex-col md:overflow-y-auto md:p-0">
        <label className="relative min-w-0 flex-1 md:flex-none">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => filtrar(categoria, e.target.value)}
            placeholder="Buscar"
            aria-label="Buscar producto"
            className="w-full rounded-full border-2 border-primary bg-card py-2 pl-9 pr-3"
          />
        </label>
        <select
          value={categoria}
          onChange={(e) => filtrar(e.target.value, busqueda)}
          aria-label="Categoría"
          className="w-36 rounded-full border-2 border-primary bg-card px-3 py-2 font-bold md:hidden"
        >
          {categorias.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div role="group" aria-label="Categorías" className="hidden flex-col gap-1 md:flex">
          {categorias.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={categoria === c}
              onClick={() => filtrar(c, busqueda)}
              className={cn(
                'rounded-lg px-3 py-2 text-left font-bold',
                categoria === c ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div>

      {filtrados.length === 0 && <p className="mt-8">No encontramos productos con esa búsqueda.</p>}

      <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {filtrados.slice(0, cuantos).map((p) => (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl border-2 border-primary bg-card">
            <button type="button" onClick={() => setAbierto(p)} className="flex flex-1 flex-col text-left">
              <span className="relative block aspect-square w-full bg-accent">
                <Image src={p.foto} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              </span>
              <span className="flex flex-col gap-1 p-3">
                <span className="line-clamp-2 font-serif leading-snug">{p.nombre}</span>
                <span className="line-clamp-2 text-sm text-muted-foreground">{p.detalle}</span>
                <span className="text-xl font-extrabold">{formatoCLP(p.precio)}</span>
                {p.precio_mayor && p.min_mayor && <span className="text-sm font-bold">{formatoCLP(p.precio_mayor)} c/u desde {p.min_mayor}</span>}
                <span className="text-sm font-bold underline">Ver detalle</span>
              </span>
            </button>
            <div className="px-3 pb-3">
              {p.colores?.length ? (
                <button type="button" onClick={() => setAbierto(p)} className="w-full rounded-lg bg-primary px-2 py-2.5 text-sm font-bold text-primary-foreground">Elegir color</button>
              ) : (
                <BotonAgregar id={p.id} />
              )}
            </div>
          </li>
        ))}
      </ul>

      {filtrados.length > cuantos && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setCuantos(cuantos + POR_TANDA)}
            className="rounded-full border-2 border-primary bg-card px-8 py-3 font-bold hover:bg-muted"
          >
            Ver más ({filtrados.length - cuantos})
          </button>
        </div>
      )}

      </div>
      </div>

      {abierto && <Ficha p={abierto} cerrar={() => setAbierto(null)} />}
    </section>
  )
}

function BotonAgregar({ id }: { id: string }) {
  const { add, lines } = useCart()
  const enCarrito = lines.find((l) => l.product.id === id)?.cantidad ?? 0
  const Icono = enCarrito > 0 ? Check : Plus

  return (
    <button
      type="button"
      onClick={() => add(id)}
      className="flex w-full items-center justify-center gap-1 rounded-lg bg-primary px-2 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
    >
      <Icono className="size-4 shrink-0" aria-hidden="true" />
      {enCarrito > 0 ? `Agregar otro (${enCarrito})` : 'Agregar'}
    </button>
  )
}

function Ficha({ p, cerrar }: { p: Product; cerrar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [foto, setFoto] = useState(p.foto)
  const [color, setColor] = useState(p.colores?.[0] ?? '')
  const fotos = [p.foto, ...(p.extras ?? [])]

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={cerrar}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      aria-label={p.nombre}
      className="m-auto max-h-[90dvh] w-[min(94vw,56rem)] overflow-y-auto rounded-2xl border-2 border-primary bg-card p-0 text-foreground backdrop:bg-black/70"
    >
      <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Cerrar"
          className="justify-self-end rounded-full border-2 border-primary p-1 md:col-span-2"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        <div className="flex flex-col gap-2">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
            <Image src={foto} alt={p.nombre} fill sizes="(min-width: 768px) 28rem, 94vw" className="object-contain" />
          </div>
          {fotos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {fotos.map((url, i) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setFoto(url)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-pressed={foto === url}
                  className={cn(
                    'relative size-16 shrink-0 overflow-hidden rounded-lg border-2',
                    foto === url ? 'border-primary' : 'border-transparent',
                  )}
                >
                  <Image src={url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm font-bold text-muted-foreground">{p.categoria}</p>
          <h3 className="font-serif text-2xl">{p.nombre}</h3>
          <p className="text-3xl font-extrabold">{formatoCLP(p.precio)}</p>
          <p className="whitespace-pre-line leading-relaxed">{p.detalle}</p>
          {p.precio_mayor && p.min_mayor && <p className="font-bold">Por mayor: {formatoCLP(p.precio_mayor)} c/u desde {p.min_mayor} unidades</p>}
          {!!p.colores?.length && (
            <div role="group" aria-label="Color" className="flex flex-wrap gap-2">
              {p.colores.map((c) => (
                <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)}
                  className={cn('rounded-full border-2 border-primary px-4 py-1.5 text-sm font-bold', color === c && 'bg-primary text-primary-foreground')}>
                  <span aria-hidden="true" style={{ background: muestra(c) }} className="mr-2 inline-block size-4 rounded border border-current align-middle" />{c}</button>
              ))}
            </div>
          )}
          <BotonAgregar id={color ? `${p.id}::${color}` : p.id} />
        </div>
      </div>
    </dialog>
  )
}
