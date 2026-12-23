export const CORREO_DESTINO = 'ilyon3d@gmail.com'

export function texto(v: unknown, max: number, requerido = true) {
  if (typeof v !== 'string') return requerido ? null : ''
  const t = v.trim()
  if (requerido && !t) return null
  return t.slice(0, max)
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const WHATSAPP_RE = /^[+\d\s()-]{8,20}$/

export function generarNumero(prefijo: string, fecha = new Date()) {
  const stamp = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(fecha)
    .replace(/\D/g, '')
  return `${prefijo}-${stamp.slice(0, 4)}-${stamp.slice(4)}`
}

export function fechaChile(fecha = new Date()) {
  return fecha.toLocaleString('es-CL', { timeZone: 'America/Santiago' })
}

export async function enviarCorreo(req: Request, campos: Record<string, string>) {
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
      body: JSON.stringify({ _template: 'box', _captcha: 'false', ...campos }),
    })
    const data = (await res.json().catch(() => null)) as { success?: string | boolean } | null
    if (!res.ok || !data || String(data.success) !== 'true') {
      console.error('[correo] FormSubmit rechazó el envío', res.status, data)
      return false
    }
    return true
  } catch (err) {
    console.error('[correo] Error enviando correo', err)
    return false
  }
}
