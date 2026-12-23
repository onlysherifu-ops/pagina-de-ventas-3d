import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE = 'ilyon_admin'
const HORAS = 2

export function configurado() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD = '', SESSION_SECRET = '', DATABASE_URL } = process.env
  return Boolean(ADMIN_EMAIL && DATABASE_URL && ADMIN_PASSWORD.length >= 14 && SESSION_SECRET.length >= 32)
}

export function iguales(a: string, b: string) {
  const h = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(h(a), h(b))
}

// Cambiar la contraseña también cierra las sesiones abiertas
const firmar = (v: string) =>
  createHmac('sha256', process.env.SESSION_SECRET! + process.env.ADMIN_PASSWORD).update(v).digest('hex')

export async function abrirSesion() {
  const expira = String(Date.now() + HORAS * 3600_000)
  ;(await cookies()).set(COOKIE, `${expira}.${firmar(expira)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: HORAS * 3600, path: '/',
  })
}

export async function cerrarSesion() {
  ;(await cookies()).delete(COOKIE)
}

export async function esAdmin() {
  if (!configurado()) return false
  const [expira, firma] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  return Boolean(firma) && Number(expira) > Date.now() && iguales(firma, firmar(expira))
}
