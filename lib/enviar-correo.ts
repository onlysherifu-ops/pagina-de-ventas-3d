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

// Los avisos se envían al bot de Telegram
export async function enviarCorreo(_req: Request, campos: Record<string, string>) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env
  const text = [campos._subject, ...Object.entries(campos)
    .filter(([k]) => !k.startsWith('_'))
    .map(([k, v]) => `${k}: ${v}`)].join('\n').slice(0, 4000)
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
    })
    if (!r.ok) console.error('[cotizacion] Telegram respondió', r.status)
    return r.ok
  } catch (err) {
    console.error('[cotizacion] Error enviando aviso', err)
    return false
  }
}
