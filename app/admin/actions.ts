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
  const nuevas = f.getAll('nuevas').filter((x): x is File => x instanceof File && x.size > 0)
  const quitar = f.getAll('quitar').map(String)
  const actuales = f.getAll('actuales').map(String)
  const malas = nuevas.some((x) => !['image/jpeg', 'image/png', 'image/webp'].includes(x.type))
  const peso = nuevas.reduce((t, x) => t + x.size, 0)
  if (malas || peso > 4_000_000 || actuales.filter((u) => !quitar.includes(u)).length + nuevas.length > 6) redirect('/admin?error=foto')
  const subidas = await Promise.all(nuevas.map(async (x) =>
    (await put(`productos/${randomUUID()}.${x.type.split('/')[1]}`, x, { access: 'public' })).url))
  const lista = [...actuales.filter((u) => !quitar.includes(u)), ...subidas]
  const portada = String(f.get('portada') ?? '')
  const elegida = portada.startsWith('nueva:') ? subidas[Number(portada.slice(6))] : portada
  const foto = lista.includes(elegida) ? elegida : (lista[0] ?? '/placeholder.jpg')
  const extras = lista.filter((u) => u !== foto)
  await db()`insert into productos (id, nombre, categoria, precio, detalle, foto, extras)
    values (${id}, ${nombre}, ${categoria}, ${precio}, ${detalle}, ${foto}, ${extras})
    on conflict (id) do update set nombre = excluded.nombre, categoria = excluded.categoria,
      precio = excluded.precio, detalle = excluded.detalle, foto = excluded.foto, extras = excluded.extras`
  const colores = campo(f, 'colores').split(',').map((c) => c.trim().replaceAll('::', ' ')).filter(Boolean)
  const mayor = Math.floor(Number(campo(f, 'precio_mayor'))) || null
  const minimo = Math.floor(Number(campo(f, 'min_mayor'))) || null
  await db()`update productos set precio_mayor = ${mayor}, min_mayor = ${minimo}, colores = ${colores} where id = ${id}`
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
