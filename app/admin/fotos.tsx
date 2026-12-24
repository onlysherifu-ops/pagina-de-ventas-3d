"use client"

import { useEffect, useRef, useState } from 'react'

async function achicar(f: File) {
  const img = await createImageBitmap(f)
  const k = Math.min(1, 1400 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = img.width * k
  c.height = img.height * k
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'
  x.fillRect(0, 0, c.width, c.height)
  x.drawImage(img, 0, 0, c.width, c.height)
  const blob = await new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), 'image/jpeg', 0.82))
  return new File([blob], 'foto.jpg', { type: 'image/jpeg' })
}

export function Fotos({ actuales }: { actuales: string[] }) {
  const input = useRef<HTMLInputElement>(null)
  const [nuevas, setNuevas] = useState<string[]>([])

  useEffect(() => {
    const form = input.current?.form
    const limpiar = () => setNuevas([])
    form?.addEventListener('reset', limpiar)
    return () => form?.removeEventListener('reset', limpiar)
  }, [])

  async function elegir(el: HTMLInputElement) {
    const datos = new DataTransfer()
    for (const f of Array.from(el.files ?? []).slice(0, 6)) datos.items.add(await achicar(f))
    el.files = datos.files
    setNuevas(Array.from(datos.files).map((f) => URL.createObjectURL(f)))
  }

  const todas = [
    ...actuales.map((url) => ({ url, valor: url, actual: true })),
    ...nuevas.map((url, i) => ({ url, valor: `nueva:${i}`, actual: false })),
  ]

  return (
    <div className="flex flex-col gap-2">
      <label className="font-bold">
        Agregar fotos (máximo 6 en total)
        <input ref={input} name="nuevas" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => elegir(e.target)} />
      </label>
      {todas.length > 0 && <p>Marca cuál es la portada:</p>}
      <div className="flex flex-wrap gap-3">
        {todas.map((t, i) => (
          <div key={t.url} className="flex w-28 flex-col gap-1">
            <label>
              <img src={t.url} alt={`Foto ${i + 1}`} className="size-28 rounded-lg border-2 border-primary object-cover" />
              <input type="radio" name="portada" value={t.valor} defaultChecked={i === 0} /> Portada
            </label>
            {t.actual && (
              <>
                <input type="hidden" name="actuales" value={t.url} />
                <label><input type="checkbox" name="quitar" value={t.url} /> Quitar</label>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
