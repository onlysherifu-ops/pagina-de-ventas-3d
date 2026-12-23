import { EMAIL_RE, WHATSAPP_RE, enviarCorreo, fechaChile, generarNumero, texto } from '@/lib/enviar-correo'

const TAMANOS = ['Pequeño (hasta 5 cm)', 'Mediano (5 a 15 cm)', 'Grande (15 a 25 cm)', 'No sé / a definir']

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ ok: false, error: 'Solicitud inválida.' }, { status: 400 })
  }

  const nombre = texto(body.nombre, 100)
  const email = texto(body.email, 120)
  const whatsapp = texto(body.whatsapp, 30)
  const descripcion = texto(body.descripcion, 2000)
  const tamano = texto(body.tamano, 40)
  const colores = texto(body.colores, 120, false)
  const referencia = texto(body.referencia, 500, false)
  const fechaLimite = texto(body.fechaLimite, 20, false)
  const cantidadNum = Number(body.cantidad)

  if (!nombre || !email || !whatsapp || !descripcion || !tamano) {
    return Response.json({ ok: false, error: 'Completa todos los datos obligatorios.' }, { status: 400 })
  }
  if (!EMAIL_RE.test(email)) {
    return Response.json({ ok: false, error: 'El correo no es válido.' }, { status: 400 })
  }
  if (!WHATSAPP_RE.test(whatsapp)) {
    return Response.json({ ok: false, error: 'El WhatsApp no es válido.' }, { status: 400 })
  }
  if (!TAMANOS.includes(tamano)) {
    return Response.json({ ok: false, error: 'Tamaño inválido.' }, { status: 400 })
  }
  if (!Number.isInteger(cantidadNum) || cantidadNum < 1 || cantidadNum > 500) {
    return Response.json({ ok: false, error: 'La cantidad debe ser entre 1 y 500.' }, { status: 400 })
  }
  if (referencia && !/^https?:\/\/\S+$/i.test(referencia)) {
    return Response.json({ ok: false, error: 'El link de referencia debe empezar con http:// o https://' }, { status: 400 })
  }

  const numero = generarNumero('COT')
  const ok = await enviarCorreo(req, {
    _subject: `Nueva cotización ${numero} - ${nombre}`,
    _replyto: email,
    'N° de cotización': numero,
    Fecha: fechaChile(),
    Cliente: nombre,
    Correo: email,
    WhatsApp: whatsapp,
    'Qué necesita': descripcion,
    Tamaño: tamano,
    Cantidad: String(cantidadNum),
    Colores: colores || '(sin preferencia)',
    'Link de referencia': referencia || '(no envió)',
    'Lo necesita para': fechaLimite || '(sin fecha)',
    Estado: 'Por cotizar',
  })

  if (!ok) {
    return Response.json(
      { ok: false, error: 'No pudimos enviar tu solicitud. Intenta otra vez en unos minutos.' },
      { status: 502 },
    )
  }
  return Response.json({ ok: true, numero })
}
