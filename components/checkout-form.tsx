'use client'

import { useState } from 'react'
import { ENVIOS, formatoCLP } from '@/lib/products'
import { useCart } from './cart-context'

const REGIONES = [
  'Arica y Parinacota',
  'Tarapacá',
  'Antofagasta',
  'Atacama',
  'Coquimbo',
  'Valparaíso',
  'Metropolitana',
  "O'Higgins",
  'Maule',
  'Ñuble',
  'Biobío',
  'La Araucanía',
  'Los Ríos',
  'Los Lagos',
  'Aysén',
  'Magallanes',
]

const inputClass =
  'w-full rounded-lg border-2 border-input bg-card px-3 py-2.5 font-normal outline-none focus-visible:ring-4 focus-visible:ring-ring/60'

export function CheckoutForm({ onSuccess }: { onSuccess: (numero: string) => void }) {
  const { lines, subtotal, clear } = useCart()
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (enviando) return
    setError('')
    setEnviando(true)
    const datos = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const res = await fetch('/api/pedido', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...datos,
          items: lines.map((l) => ({ id: l.product.id, cantidad: l.cantidad })),
        }),
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error)
      clear()
      onSuccess(data.numero)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'No pudimos enviar tu pedido. Intenta otra vez.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-serif text-lg">Contacto</legend>
        <label className="flex flex-col gap-1 font-bold">
          Nombre y apellido
          <input name="nombre" required maxLength={100} autoComplete="name" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Correo
          <input name="email" type="email" required maxLength={120} autoComplete="email" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          WhatsApp
          <input
            name="whatsapp"
            type="tel"
            required
            maxLength={20}
            autoComplete="tel"
            placeholder="+56 9 1234 5678"
            className={inputClass}
          />
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-serif text-lg">Dirección de entrega</legend>
        <label className="flex flex-col gap-1 font-bold">
          Calle y número
          <input name="calle" required maxLength={150} autoComplete="address-line1" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Casa o departamento (opcional)
          <input name="depto" maxLength={60} autoComplete="address-line2" className={inputClass} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 font-bold">
            Comuna
            <input name="comuna" required maxLength={80} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 font-bold">
            Ciudad
            <input name="ciudad" required maxLength={80} autoComplete="address-level2" className={inputClass} />
          </label>
        </div>
        <label className="flex flex-col gap-1 font-bold">
          Región
          <select name="region" required defaultValue="Metropolitana" className={inputClass}>
            {REGIONES.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Envío
          <select name="envio" required className={inputClass}>
            {ENVIOS.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Comentario (opcional)
          <textarea
            name="comentario"
            maxLength={1000}
            rows={3}
            placeholder="Colores, nombres para personalizar, fecha que lo necesitas..."
            className={inputClass}
          />
        </label>
      </fieldset>

      <div className="flex flex-col gap-2 rounded-xl border-2 border-primary bg-card p-4">
        <p className="font-bold">Resumen</p>
        <ul className="flex flex-col gap-1 text-sm">
          {lines.map((l) => (
            <li key={l.product.id} className="flex justify-between gap-2">
              <span>
                {l.product.nombre} x{l.cantidad}
              </span>
              <span className="font-bold">{formatoCLP(l.product.precio * l.cantidad)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t-2 border-dashed border-primary/40 pt-2 text-lg">
          <span className="font-bold">Subtotal</span>
          <span className="font-extrabold">{formatoCLP(subtotal)}</span>
        </div>
        <p className="text-sm text-muted-foreground">
          No pagas ahora. Te escribiremos por WhatsApp con el total y el costo del envío.
        </p>
      </div>

      <p role="status" aria-live="polite" className="text-sm font-bold text-destructive">
        {error}
      </p>

      <button
        type="submit"
        disabled={enviando}
        className="rounded-lg bg-accent px-6 py-3 font-bold text-accent-foreground hover:brightness-105 disabled:opacity-60"
      >
        {enviando ? 'Enviando pedido...' : 'Enviar pedido'}
      </button>
    </form>
  )
}
