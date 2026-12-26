import { neon } from '@neondatabase/serverless'
import { PRODUCTOS, type Product } from './products'

export async function getProductos(todos = false): Promise<(Product & { oculto?: boolean })[]> {
  if (!process.env.DATABASE_URL) return PRODUCTOS
  const sql = neon(process.env.DATABASE_URL)
  const filas = await sql`select id, nombre, categoria, precio, detalle, foto, extras, oculto, precio_mayor, min_mayor, colores from productos where ${todos} or not oculto order by creado`
  return filas as (Product & { oculto?: boolean })[]
}
