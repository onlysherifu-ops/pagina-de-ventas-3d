import { configurado, esAdmin } from '@/lib/auth'
import { getProductos } from '@/lib/get-productos'
import type { Product } from '@/lib/products'
import { Fotos } from './fotos'
import { entrar, lote, guardar, salir } from './actions'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Administración', robots: { index: false, follow: false } }

const input = 'w-full rounded-lg border-2 border-primary bg-card px-3 py-2'
const boton = 'rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground'
const ERRORES: Record<string, string> = {
  datos: 'Correo o contraseña incorrectos.',
  espera: 'Demasiados intentos. Espera 15 minutos.',
  producto: 'Revisa nombre, categoría y precio (solo números).',
  foto: 'Usa JPG, PNG o WEBP. Máximo 6 fotos por producto.',
  nada: 'Selecciona al menos un producto.',
  confirmar: 'Marca la casilla para borrar.',
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  const aviso = error && <p role="alert" className="font-bold text-red-700">{ERRORES[error]}</p>
  if (!configurado())
    return <main className="p-6">Falta o es muy corta: {[
      !process.env.ADMIN_EMAIL && 'ADMIN_EMAIL',
      (process.env.ADMIN_PASSWORD ?? '').length < 14 && 'ADMIN_PASSWORD (14+)',
      (process.env.SESSION_SECRET ?? '').length < 32 && 'SESSION_SECRET (32+)',
      !process.env.DATABASE_URL && 'DATABASE_URL',
    ].filter(Boolean).join(', ')}</main>
  if (!(await esAdmin()))
    return (
      <main className="mx-auto max-w-sm p-6">
        <form action={entrar} className="flex flex-col gap-3">
          <h1 className="font-serif text-3xl">Administración</h1>
          {aviso}
          <input className={input} name="correo" type="email" placeholder="Correo" aria-label="Correo" required />
          <input className={input} name="clave" type="password" placeholder="Contraseña" aria-label="Contraseña" required />
          <button className={boton}>Entrar</button>
        </form>
      </main>
    )
  const productos = await getProductos(true)
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <form action={salir}><button className={boton}>Cerrar sesión</button></form>
      {aviso}
      <h1 className="font-serif text-3xl">Nuevo producto</h1>
      <Formulario />
      <h2 className="font-serif text-2xl">Tu catálogo</h2>
      <form id="lote" action={lote} className="flex flex-wrap items-center gap-3">
        <button className={boton} name="accion" value="ocultar">Ocultar</button>
        <button className={boton} name="accion" value="mostrar">Mostrar</button>
        <button className={boton} name="accion" value="borrar">Borrar</button>
        <label><input type="checkbox" name="seguro" /> Sí, borrar para siempre</label>
      </form>
      {productos.map((p) => (
        <div key={p.id} className="flex items-start gap-3">
          <input type="checkbox" name="ids" value={p.id} form="lote" aria-label={`Seleccionar ${p.nombre}`} className="mt-4 size-5" />
          <details className="flex-1 rounded-xl border-2 border-primary p-3">
            <summary className="font-bold">{p.nombre} (${p.precio}){p.oculto ? ' · OCULTO' : ''}</summary>
            <Formulario p={p} />
          </details>
        </div>
      ))}
    </main>
  )
}

function Formulario({ p }: { p?: Product }) {
  return (
    <form action={guardar} className="mt-3 flex flex-col gap-3">
      <input type="hidden" name="id" value={p?.id ?? ''} />
      <input className={input} name="nombre" placeholder="Nombre" aria-label="Nombre" defaultValue={p?.nombre} required />
      <input className={input} name="categoria" placeholder="Categoría" aria-label="Categoría" defaultValue={p?.categoria} required />
      <input className={input} name="precio" type="number" min="1" placeholder="Precio en pesos" aria-label="Precio" defaultValue={p?.precio} required />
      <input className={input} name="precio_mayor" type="number" min="1" placeholder="Precio por mayor c/u (opcional)" aria-label="Precio por mayor" defaultValue={p?.precio_mayor ?? ''} />
      <input className={input} name="min_mayor" type="number" min="2" placeholder="Desde cuántas unidades" aria-label="Mínimo por mayor" defaultValue={p?.min_mayor ?? ''} />
      <input className={input} name="colores" placeholder="Colores separados por coma: Rosa, Negro, Violeta" aria-label="Colores" defaultValue={p?.colores?.join(', ')} />
      <textarea className={input} name="detalle" placeholder="Descripción" aria-label="Descripción" defaultValue={p?.detalle} />
      <Fotos key={p ? [p.foto, ...(p.extras ?? [])].join() : 'nuevo'} actuales={p ? [p.foto, ...(p.extras ?? [])] : []} />
      <button className={boton}>Guardar</button>
    </form>
  )
}
