export type Product = {
  id: string
  nombre: string
  categoria: string
  precio: number
  detalle: string
  foto: string
  precio_mayor?: number | null
  min_mayor?: number | null
  colores?: string[]
  extras?: string[]
}

// Edita aquí tus productos. El precio va en pesos chilenos, sin puntos.
export const PRODUCTOS: Product[] = [
  {
    id: 'grinch-pack-6',
    nombre: 'Pack 6 Grinch navideños',
    categoria: 'Navidad',
    precio: 5000,
    detalle: 'Seis figuras de 5 cm con gorro, ideales para el árbol o regalo.',
    foto: '/productos/grinch.png',
  },
  {
    id: 'esferas-nombre',
    nombre: 'Esferas con nombre',
    categoria: 'Navidad',
    precio: 3500,
    detalle: 'Esfera de 8 cm personalizada con el nombre que quieras.',
    foto: '/productos/esferas.png',
  },
  {
    id: 'maceta-geometrica',
    nombre: 'Maceta geométrica',
    categoria: 'Hogar',
    precio: 6500,
    detalle: 'Maceta low-poly de 10 cm con drenaje. Varios colores.',
    foto: '/productos/maceta.png',
  },
  {
    id: 'lampara-luna',
    nombre: 'Lámpara luna lithophane',
    categoria: 'Hogar',
    precio: 15000,
    detalle: 'Luna de 12 cm con luz cálida LED y base de madera.',
    foto: '/productos/lampara.png',
  },
  {
    id: 'soporte-audifonos',
    nombre: 'Soporte audífonos león',
    categoria: 'Escritorio',
    precio: 9000,
    detalle: 'Soporte firme de 25 cm con silueta de león. Negro mate.',
    foto: '/productos/soporte.png',
  },
  {
    id: 'organizador',
    nombre: 'Organizador de escritorio',
    categoria: 'Escritorio',
    precio: 8000,
    detalle: 'Módulos para lápices, celular y clips. Se pueden combinar.',
    foto: '/productos/organizador.png',
  },
  {
    id: 'dragon-articulado',
    nombre: 'Dragón articulado',
    categoria: 'Figuras',
    precio: 7500,
    detalle: 'Dragón flexible de 30 cm, se imprime con todas sus piezas móviles.',
    foto: '/productos/dragon.png',
  },
  {
    id: 'llaveros-pack-5',
    nombre: 'Pack 5 llaveros con nombre',
    categoria: 'Personalizados',
    precio: 4000,
    detalle: 'Cinco llaveros bicolor con el nombre o texto que elijas.',
    foto: '/productos/llaveros.png',
  },
]

export const ENVIOS = ['Starken', 'Blue Express', 'Chilexpress', 'Retiro en persona'] as const

export function formatoCLP(valor: number) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(valor)
}
