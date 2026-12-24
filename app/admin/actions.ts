'use server'

import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { neon } from '@neondatabase/serverless'
import { put } from '@vercel/blob'
import { abrirSesion, cerrarSesion, configurado, esAdmin, iguales } from '@/lib/auth'

const db = () => neon(process.env.DATABASE_URL!)
const campo = (f: FormData, n: string, max = 300) => String(f.get(n) ?? '').trim().slice(0, max)

export async function entrar(f: FormData) {
  if (!configurado()) redirect('/admin')
  const sql = db()
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'local'
  // Máximo 5 intentos fallidos cada 15 minutos
  const [{ n }] = await sql`select count(*)::int as n from intentos where ip = ${ip} and fecha > now() - interval '15 minutes'`
  if (n >= 5) redirect('/admin?error=espera')
  const okCorreo = iguales(campo(f, 'correo').toLowerCase(), process.env.ADMIN_EMAIL!.toLowerCase())
  const okClave = iguales(String(f.get('clave') ?? ''), process.env.ADMIN_PASSWORD!)
  if (!okCorreo || !okClave) {
    await sql`insert into intentos (ip) values (${ip})`
    redirect('/admin?error=datos')
  }
  await abrirSesion()
  redirect('/admin')
}

export async function salir() {
  await cerrarSesion()
  redirect('/admin')
}

export async function guardar(f: FormData) {
  if (!(await esAdmin())) redirect('/admin')
  const id = campo(f, 'id') || randomUUID()
  const nombre = campo(f, 'nombre', 100)
  const categoria = campo(f, 'categoria', 40)
  const detalle = campo(f, 'detalle')
  const precio = Number(campo(f, 'precio'))
  if (!nombre || !categoria || !Number.isInteger(precio) || precio < 1) redirect('/admin?error=producto')
  let foto = ''
  const archivo = f.get('foto')
  if (archivo instanceof File && archivo.size > 0) {
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[archivo.type]
    if (!ext || archivo.size > 4_000_000) redirect('/admin?error=foto')
    foto = (await put(`productos/${randomUUID()}.${ext}`, archivo, { access: 'public' })).url
  }
  const nuevas = f.getAll('extras').filter((x): x is File => x instanceof File && x.size > 0)
  const peso = nuevas.reduce((s, x) => s + x.size, archivo instanceof File ? archivo.size : 0)
  if (nuevas.length > 5 || peso > 4_000_000 || nuevas.some((x) => !['image/jpeg', 'image/png', 'image/webp'].includes(x.type))) redirect('/admin?error=foto')
  const extras = await Promise.all(nuevas.map(async (x) =>
    (await put(`productos/${randomUUID()}.${x.type.split('/')[1]}`, x, { access: 'public' })).url))
  const cambiarExtras = extras.length > 0 || f.get('quitar') === 'on'
  await db()`insert into productos (id, nombre, categoria, precio, detalle, foto, extras)
    values (${id}, ${nombre}, ${categoria}, ${precio}, ${detalle}, ${foto || '/placeholder.jpg'}, ${extras})
    on conflict (id) do update set nombre = excluded.nombre, categoria = excluded.categoria,
      precio = excluded.precio, detalle = excluded.detalle,
      extras = case when ${cambiarExtras} then excluded.extras else productos.extras end,
      foto = case when ${foto} = '' then productos.foto else excluded.foto end`
  revalidatePath('/')
  redirect('/admin')
}

export async function borrar(f: FormData) {
  if (!(await esAdmin())) redirect('/admin')
  if (f.get('seguro') !== 'on') redirect('/admin?error=confirmar')
  await db()`delete from productos where id = ${campo(f, 'id')}`
  revalidatePath('/')
  redirect('/admin')
}

export async function lote(f: FormData) {
  if (!(await esAdmin())) redirect('/admin')
  const ids = f.getAll('ids').map(String)
  const accion = f.get('accion')
  if (ids.length === 0) redirect('/admin?error=nada')
  if (accion === 'borrar') {
    if (f.get('seguro') !== 'on') redirect('/admin?error=confirmar')
    await db()`delete from productos where id = any(${ids})`
  } else {
    await db()`update productos set oculto = ${accion === 'ocultar'} where id = any(${ids})`
  }
  revalidatePath('/')
  redirect('/admin')
}
