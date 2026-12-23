'use client'

import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

const TAMANOS = ['Pequeño (hasta 5 cm)', 'Mediano (5 a 15 cm)', 'Grande (15 a 25 cm)', 'No sé / a definir']

const inputClass =
  'w-full rounded-lg border-2 border-input bg-card px-3 py-2.5 font-normal text-card-foreground outline-none focus-visible:ring-4 focus-visible:ring-ring/60'

export function QuoteForm() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [numero, setNumero] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (enviando) return
    setError('')
    setEnviando(true)
    const form = e.currentTarget
    try {
      const res = await fetch('/api/cotizacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error)
      form.reset()
      setNumero(data.numero)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'No pudimos enviar tu solicitud. Intenta otra vez.')
    } finally {
      setEnviando(false)
    }
  }

  if (numero) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-card p-6 text-card-foreground">
        <CheckCircle2 className="size-10 text-accent" aria-hidden="true" />
        <p className="font-serif text-2xl">¡Solicitud enviada!</p>
        <p className="leading-relaxed text-muted-foreground">
          Tu número de cotización es <strong className="text-card-foreground">{numero}</strong>. Te escribiremos por
          WhatsApp o correo con el precio y el plazo.
        </p>
        <button
          type="button"
          onClick={() => setNumero('')}
          className="rounded-lg border-2 border-primary px-4 py-2 font-bold hover:bg-muted"
        >
          Pedir otra cotización
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-2xl bg-card p-5 text-card-foreground md:p-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 font-bold">
          Nombre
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
      </div>

      <label className="flex flex-col gap-1 font-bold">
        ¿Qué necesitas?
        <textarea
          name="descripcion"
          required
          maxLength={2000}
          rows={4}
          placeholder="Ej: un llavero con el logo de mi empresa, una figura de mi mascota, un repuesto para..."
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 font-bold">
          Tamaño aproximado
          <select name="tamano" required defaultValue={TAMANOS[3]} className={inputClass}>
            {TAMANOS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Cantidad
          <input name="cantidad" type="number" required min={1} max={500} defaultValue={1} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          ¿Para cuándo? (opcional)
          <input name="fechaLimite" type="date" className={inputClass} />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 font-bold">
          Colores (opcional)
          <input name="colores" maxLength={120} placeholder="Ej: negro y dorado" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 font-bold">
          Link de referencia (opcional)
          <input
            name="referencia"
            type="url"
            maxLength={500}
            placeholder="Foto en Drive, Instagram, Thingiverse..."
            className={inputClass}
          />
        </label>
      </div>

      <p role="status" aria-live="polite" className="text-sm font-bold text-destructive">
        {error}
      </p>

      <button
        type="submit"
        disabled={enviando}
        className="self-start rounded-lg bg-accent px-6 py-3 font-bold text-accent-foreground hover:brightness-105 disabled:opacity-60"
      >
        {enviando ? 'Enviando...' : 'Pedir cotización'}
      </button>
    </form>
  )
}
