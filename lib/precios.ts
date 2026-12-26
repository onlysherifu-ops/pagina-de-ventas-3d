import type { Product } from './products'

// Cada línea del carrito es "id" o "id::color"
export function lineasDe(productos: Product[], items: Record<string, number>) {
  const partes = Object.entries(items).map(([clave, cantidad]) => {
    const [id, color] = clave.split('::')
    return { clave, id, color, cantidad }
  })
  return partes.flatMap(({ clave, id, color, cantidad }) => {
    const p = productos.find((x) => x.id === id)
    const colores = p?.colores ?? []
    if (!p || (colores.length ? !colores.includes(color) : color)) return []
    // Para el precio por mayor se suman todos los colores del producto
    const total = partes.filter((x) => x.id === id).reduce((s, x) => s + x.cantidad, 0)
    const mayor = p.precio_mayor && p.min_mayor && total >= p.min_mayor
    return [{ cantidad, product: { ...p, id: clave, nombre: color ? `${p.nombre} (${color})` : p.nombre,
      precio: mayor ? p.precio_mayor! : p.precio } }]
  })
}
