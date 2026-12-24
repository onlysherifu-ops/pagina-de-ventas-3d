'use client'

import Image from 'next/image'
import { ShoppingBag } from 'lucide-react'
import { useCart } from './cart-context'

export function SiteHeader() {
  const { totalUnidades, setOpen } = useCart()

  return (
    <header className="sticky top-0 z-30 border-b-4 border-accent bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
        <a href="#inicio" className="flex items-center gap-3">
          <Image src="/images/logo.jpg" alt="" width={48} height={48} className="rounded-lg" priority />
          <span className="font-serif text-2xl leading-none">ILYON3D</span>
        </a>
        <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 md:flex">
          <a href="#catalogo" className="rounded-lg px-3 py-2 font-bold hover:bg-primary-foreground/10">
            Catálogo
          </a>
          <a href="#como-funciona" className="rounded-lg px-3 py-2 font-bold hover:bg-primary-foreground/10">
            Cómo comprar
          </a>
          <a href="#personalizado" className="rounded-lg px-3 py-2 font-bold hover:bg-primary-foreground/10">
            A pedido
          </a>
          <a href="#preguntas" className="rounded-lg px-3 py-2 font-bold hover:bg-primary-foreground/10">
            Preguntas
          </a>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="ml-auto flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-bold text-accent-foreground md:ml-2"
        >
          <ShoppingBag className="size-5" aria-hidden="true" />
          <span className="sr-only lg:not-sr-only">Carrito</span>
          <span className="min-w-6 rounded-full bg-primary px-2 text-sm text-primary-foreground">
            {totalUnidades}
          </span>
        </button>
      </div>
    </header>
  )
}
