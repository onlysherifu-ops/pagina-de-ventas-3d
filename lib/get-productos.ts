import { neon } from '@neondatabase/serverless'
import { PRODUCTOS, type Product } from './products'

export async function getProductos(): Promise<Product[]> {
  if (!process.env.DATABASE_URL) return PRODUCTOS
  const sql = neon(process.env.DATABASE_URL)
  const filas = await sql`select id, nombre, categoria, precio, detalle, foto from productos order by creado`
  return filas as Product[]
}
