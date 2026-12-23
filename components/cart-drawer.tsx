'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, Minus, Plus, Trash2, X } from 'lucide-react'
import { formatoCLP } from '@/lib/products'
import { MAX_POR_PRODUCTO, useCart } from './cart-context'
import { CheckoutForm } from './checkout-form'

export function CartDrawer() {
  const { isOpen, setOpen, lines, subtotal, setCantidad, remove } = useCart()
  const [paso, setPaso] = useState<'carrito' | 'datos' | 'listo'>('carrito')
  const [numero, setNumero] = useState('')
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, setOpen])

  useEffect(() => {
    if (!isOpen && paso === 'listo') setPaso('carrito')
  }, [isOpen, paso])

  if (!isOpen) return null

  const titulo = paso === 'carrito' ? 'Tu carrito' : paso === 'datos' ? 'Datos de entrega' : 'Pedido enviado'

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Cerrar carrito"
        tabIndex={-1}
        className="absolute inset-0 bg-primary/60"
        onClick={() => setOpen(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="carrito-titulo"
        className="relative flex h-full w-full max-w-md flex-col bg-background animate-in slide-in-from-right duration-200"
      >
        <div className="flex items-center gap-2 border-b-4 border-accent bg-primary px-4 py-4 text-primary-foreground">
          {paso === 'datos' && (
            <button
              type="button"
              onClick={() => setPaso('carrito')}
              className="rounded-lg p-1.5 hover:bg-primary-foreground/10"
              aria-label="Volver al carrito"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
          )}
          <h2 id="carrito-titulo" className="font-serif text-2xl">
            {titulo}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={() => setOpen(false)}
            className="ml-auto rounded-lg p-1.5 hover:bg-primary-foreground/10"
            aria-label="Cerrar"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {paso === 'listo' ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <Image src="/images/logo.jpg" alt="" width={120} height={120} className="rounded-2xl" />
            <p className="font-serif text-2xl">{'¡Gracias por tu pedido!'}</p>
            <p className="text-lg">
              Tu número es <strong className="font-extrabold">{numero}</strong>
            </p>
            <p className="leading-relaxed text-muted-foreground">
              Te escribiremos por WhatsApp con el total final, el costo de envío y los datos de pago.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-lg bg-primary px-6 py-3 font-bold text-primary-foreground"
            >
              Seguir mirando
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-lg font-bold">Aún no agregas productos.</p>
            <a
              href="#catalogo"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-accent px-6 py-3 font-bold text-accent-foreground"
            >
              Ir al catálogo
            </a>
          </div>
        ) : paso === 'datos' ? (
          <div className="flex-1 overflow-y-auto p-4">
            <CheckoutForm
              onSuccess={(n) => {
                setNumero(n)
                setPaso('listo')
              }}
            />
          </div>
        ) : (
          <>
            <ul className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              {lines.map(({ product, cantidad }) => (
                <li key={product.id} className="flex gap-3 rounded-xl border-2 border-primary bg-card p-3">
                  <Image
                    src={product.foto}
                    alt=""
                    width={80}
                    height={80}
                    className="size-20 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold leading-snug">{product.nombre}</p>
                      <button
                        type="button"
                        onClick={() => remove(product.id)}
                        className="rounded p-1 text-muted-foreground hover:text-destructive"
                        aria-label={`Quitar ${product.nombre}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center rounded-lg border-2 border-primary">
                        <button
                          type="button"
                          onClick={() => setCantidad(product.id, cantidad - 1)}
                          className="p-1.5"
                          aria-label={`Quitar una unidad de ${product.nombre}`}
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-bold" aria-live="polite">
                          {cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCantidad(product.id, cantidad + 1)}
                          disabled={cantidad >= MAX_POR_PRODUCTO}
                          className="p-1.5 disabled:opacity-40"
                          aria-label={`Agregar una unidad de ${product.nombre}`}
                        >
                          <Plus className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="font-extrabold">{formatoCLP(product.precio * cantidad)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3 border-t-2 border-primary bg-card p-4">
              <div className="flex items-center justify-between text-lg">
                <span className="font-bold">Subtotal</span>
                <span className="font-extrabold">{formatoCLP(subtotal)}</span>
              </div>
              <p className="text-sm text-muted-foreground">El envío se cotiza y se confirma por WhatsApp.</p>
              <button
                type="button"
                onClick={() => setPaso('datos')}
                className="rounded-lg bg-accent px-6 py-3 font-bold text-accent-foreground hover:brightness-105"
              >
                Continuar con mis datos
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
