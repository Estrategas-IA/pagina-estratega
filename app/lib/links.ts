// Solo links de checkout de Whop (https://whop.com/...). Cualquier otra cosa no muestra el botón: así un link mal
// copiado nunca lleva a otro sitio.
export function checkoutWhop(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length > 2048) return ''
  let u: URL
  try { u = new URL(raw.trim()) } catch { return '' }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return ''
  if (u.hostname !== 'whop.com' && u.hostname !== 'www.whop.com') return ''
  return u.toString()
}
