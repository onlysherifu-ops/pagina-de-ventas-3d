import { ENVIOS, formatoCLP } from '@/lib/products'
import { getProductos } from '@/lib/get-productos'

const CORREO_DESTINO = 'ilyon3d@gmail.com'
const MAX_POR_PRODUCTO = 20

type Body = {
  items?: unknown
  nombre?: unknown
  email?: unknown
  whatsapp?: unknown
  calle?: unknown
  depto?: unknown
  comuna?: unknown
  ciudad?: unknown
  region?: unknown
  envio?: unknown
  comentario?: unknown
}

function texto(v: unknown, max: number, requerido = true) {
  if (typeof v !== 'string') return requerido ? null : ''
  const t = v.trim()
  if (requerido && !t) return null
  return t.slice(0, max)
}

export async function POST(req: Request) {
  let body: Body
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: 'Solicitud inválida.' }, { status: 400 })
  }

  const nombre = texto(body.nombre, 100)
  const email = texto(body.email, 120)
  const whatsapp = texto(body.whatsapp, 30)
  const calle = texto(body.calle, 150)
  const depto = texto(body.depto, 60, false)
  const comuna = texto(body.comuna, 80)
  const ciudad = texto(body.ciudad, 80)
  const region = texto(body.region, 80)
  const envio = texto(body.envio, 40)
  const comentario = texto(body.comentario, 1000, false)

  if (!nombre || !email || !whatsapp || !calle || !comuna || !ciudad || !region || !envio) {
    return Response.json({ ok: false, error: 'Completa todos los datos obligatorios.' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: 'El correo no es válido.' }, { status: 400 })
  }
  if (!/^[+\d\s()-]{8,20}$/.test(whatsapp)) {
    return Response.json({ ok: false, error: 'El WhatsApp no es válido.' }, { status: 400 })
  }
  if (!(ENVIOS as readonly string[]).includes(envio)) {
    return Response.json({ ok: false, error: 'Método de envío inválido.' }, { status: 400 })
  }

  const PRODUCTOS = await getProductos()
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > PRODUCTOS.length) {
    return Response.json({ ok: false, error: 'Tu carrito está vacío.' }, { status: 400 })
  }

  const cantidades = new Map<string, number>()
  for (const raw of body.items) {
    const item = raw as { id?: unknown; cantidad?: unknown }
    const producto = PRODUCTOS.find((p) => p.id === item.id)
    const cantidad = item.cantidad
    if (!producto || typeof cantidad !== 'number' || !Number.isInteger(cantidad) || cantidad < 1) {
      return Response.json({ ok: false, error: 'Hay un producto inválido en el carrito.' }, { status: 400 })
    }
    const total = (cantidades.get(producto.id) ?? 0) + cantidad
    if (total > MAX_POR_PRODUCTO) {
      return Response.json(
        { ok: false, error: `Máximo ${MAX_POR_PRODUCTO} unidades por producto.` },
        { status: 400 },
      )
    }
    cantidades.set(producto.id, total)
  }

  const lineas = [...cantidades].map(([id, cantidad]) => {
    const p = PRODUCTOS.find((x) => x.id === id)!
    return { nombre: p.nombre, cantidad, precio: p.precio, total: p.precio * cantidad }
  })
  const subtotal = lineas.reduce((s, l) => s + l.total, 0)

  const ahora = new Date()
  const stamp = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(ahora)
    .replace(/\D/g, '')
  const numero = `ILY-${stamp.slice(0, 4)}-${stamp.slice(4)}`
  const fecha = ahora.toLocaleString('es-CL', { timeZone: 'America/Santiago' })

  const detalle = lineas
    .map((l) => `- ${l.nombre} x${l.cantidad} (${formatoCLP(l.precio)} c/u) = ${formatoCLP(l.total)}`)
    .join('\n')
  const direccion = [calle, depto, comuna, ciudad, region].filter(Boolean).join(', ')

  const origin = req.headers.get('origin') ?? new URL(req.url).origin

  try {
    const res = await fetch(`https://formsubmit.co/ajax/${CORREO_DESTINO}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: origin,
        Referer: `${origin}/`,
      },
      body: JSON.stringify({
        _subject: `Nuevo pedido ${numero} - ${nombre} - ${formatoCLP(subtotal)}`,
        _template: 'box',
        _captcha: 'false',
        _replyto: email,
        'N° de pedido': numero,
        Fecha: fecha,
        Productos: detalle,
        'Subtotal (sin envío)': formatoCLP(subtotal),
        Cliente: nombre,
        Correo: email,
        WhatsApp: whatsapp,
        Dirección: direccion,
        Envío: envio,
        Comentario: comentario || '(sin comentario)',
        Estado: 'Pendiente de pago',
      }),
    })
    const data = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null
    if (!res.ok || !data || String(data.success) !== 'true') {
      console.error('[pedido] FormSubmit rechazó el envío', res.status, data)
      return Response.json(
        { ok: false, error: 'No pudimos enviar el pedido. Intenta otra vez o escríbenos por WhatsApp.' },
        { status: 502 },
      )
    }
  } catch (err) {
    console.error('[pedido] Error enviando correo', err)
    return Response.json(
      { ok: false, error: 'No pudimos enviar el pedido. Intenta otra vez o escríbenos por WhatsApp.' },
      { status: 502 },
    )
  }

  const { CORREO_SCRIPT_URL: url, CORREO_CLAVE: clave } = process.env
  if (url && clave) {
    await fetch(url, {
      method: 'POST',
      body: JSON.stringify({ clave, correo: email, nombre, numero, fecha, direccion, envio,
        subtotal: formatoCLP(subtotal),
        lineas: lineas.map((l) => `${l.nombre} x${l.cantidad}: ${formatoCLP(l.total)}`) }),
    }).catch((e) => console.error('[pedido] comprobante no enviado', e))
  }

  return Response.json({ ok: true, numero, subtotal })
}
