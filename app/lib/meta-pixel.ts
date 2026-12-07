// Meta Pixel en el navegador. Solo lo usan las páginas de venta (/ y /e/[slug]) a través de MetaPixel.tsx, y solo con el
// consentimiento de quien visita (eia_consent=granted). Sin consentimiento no se carga el script ni se dispara nada. Nunca
// en el panel, admin, /v, /legal ni /c.
// - El de la casa («Estrategas IA», NEXT_PUBLIC_META_PIXEL_ID): en / y en todas las /e/.
// - El propio del Estratega (lo guarda en el panel): solo en su /e/[slug], además del de la casa; solo PageView e
//   InitiateCheckout. Un solo fbevents.js y un `init` por Pixel; cada evento sale con `trackSingle` a UN Pixel, así los
//   del Estratega no llegan al de la casa ni al revés (`track` a secas los mandaría a todos los inicializados).
//
// El checkout es en Whop: acá solo PageView, ViewContent e InitiateCheckout. La compra (Purchase) la manda el servidor
// por la API de Conversiones; el tipo PixelEvent no la admite a propósito. Cada disparo lleva un eventID propio.
// Sin logs: ni el ID, ni la cookie, ni nada de quien visita.
import { hasMarketingConsent } from './consent'
import { isPixelId } from './estratega-pixel'

const EVENTOS = ['PageView', 'ViewContent', 'InitiateCheckout'] as const
export type PixelEvent = (typeof EVENTOS)[number]
/** Lo único que recibe el Pixel del Estratega. */
const EVENTOS_ESTRATEGA = ['PageView', 'InitiateCheckout'] as const
export type EstrategaPixelEvent = (typeof EVENTOS_ESTRATEGA)[number]
export type PixelParams = Record<string, string | number | string[]>

/** Qué botón de compra: a = Acceso Creador, b = Acceso Estratega (los `data-l` de la plantilla). */
export type CheckoutKey = 'a' | 'b'
/** Lo dispara quien abre el checkout cuando el link no sale directo (AceptacionCreador, después de aceptar los legales). */
export const CHECKOUT_EVENT = 'eia:checkout'

const FBEVENTS_SRC = 'https://connect.facebook.net/en_US/fbevents.js'

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[][]; push?: unknown; loaded?: boolean; version?: string; disablePushState?: boolean }
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq; __eiaPixel?: string; __eiaPixelE?: string }

/** El Pixel de la casa. En tu página no hay: solo carga el tuyo (pixelMeta en estratega.config.ts). */
export function metaPixelId(): string {
  return ''
}

/** El snippet estándar de Meta: la cola `fbq` y fbevents.js async. No hace nada si `fbq` ya existe. */
function snippet(w: PixelWindow): void {
  if (w.fbq) return
  const d = w.document
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args)
    else n.queue!.push(args)
  } as Fbq
  w.fbq = n
  if (!w._fbq) w._fbq = n
  n.push = n
  n.loaded = true
  n.version = '2.0'
  n.queue = []
  const t = d.createElement('script')
  t.async = true
  t.src = FBEVENTS_SRC
  const s = d.getElementsByTagName('script')[0]
  if (s?.parentNode) s.parentNode.insertBefore(t, s)
  else (d.head ?? d.documentElement).appendChild(t)
}

/**
 * Carga el Pixel (una sola vez por página) si hay ID y consentimiento. true si quedó listo para disparar.
 * Sin detección automática de botones ni PageView por cambios de historial: solo los eventos que mandamos nosotros.
 */
export function loadMetaPixel(w: PixelWindow | undefined = globalThis.window as PixelWindow | undefined): boolean {
  const id = metaPixelId()
  if (!w || !id || !hasMarketingConsent(w.document)) return false
  if (w.__eiaPixel === id) {
    w.fbq?.('consent', 'grant')
    return true
  }
  snippet(w)
  const fbq = w.fbq!
  fbq.disablePushState = true
  fbq('consent', 'grant')
  fbq('set', 'autoConfig', false, id)
  fbq('init', id)
  w.__eiaPixel = id
  return true
}

/**
 * Carga el Pixel propio del Estratega (una sola vez por página), con la misma regla de consentimiento. true si quedó
 * listo. Un ID con mala forma no carga nada; uno con buena forma que Meta ya no reconoce solo hace que Meta ignore sus
 * eventos: la página sigue igual.
 */
export function loadEstrategaPixel(id: string, w: PixelWindow | undefined = globalThis.window as PixelWindow | undefined): boolean {
  if (!w || !isPixelId(id) || !hasMarketingConsent(w.document)) return false
  if (id === metaPixelId()) return false // el mismo que el de la casa: no se inicializa dos veces
  if (w.__eiaPixelE === id) {
    w.fbq?.('consent', 'grant')
    return true
  }
  snippet(w)
  const fbq = w.fbq!
  fbq.disablePushState = true
  fbq('consent', 'grant')
  fbq('set', 'autoConfig', false, id)
  fbq('init', id)
  w.__eiaPixelE = id
  return true
}

/** Al rechazar: Meta deja de enviar lo que quede en cola (de todos los Pixels) y no se dispara nada más. */
export function revokeMetaPixel(w: PixelWindow | undefined = globalThis.window as PixelWindow | undefined): void {
  if ((w?.__eiaPixel || w?.__eiaPixelE) && w.fbq) w.fbq('consent', 'revoke')
}

function newEventId(): string {
  try {
    if (typeof crypto?.randomUUID === 'function') return crypto.randomUUID()
  } catch { /* contexto sin crypto seguro */ }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

/** Dispara un evento estándar al Pixel de la casa (solo a ese) con un eventID único. Sin Pixel cargado o sin consentimiento, no hace nada. */
export function trackMeta(event: PixelEvent, params: PixelParams = {}, w: PixelWindow | undefined = globalThis.window as PixelWindow | undefined): string | null {
  if (!(EVENTOS as readonly string[]).includes(event)) return null // nada fuera de la lista (nunca Purchase)
  const id = metaPixelId()
  if (!w?.__eiaPixel || !w.fbq || w.__eiaPixel !== id || !hasMarketingConsent(w.document)) return null
  const eventID = newEventId()
  w.fbq('trackSingle', id, event, params, { eventID })
  return eventID
}

/** Lo mismo para el Pixel del Estratega (solo a ese): PageView o InitiateCheckout. */
export function trackEstratega(id: string, event: EstrategaPixelEvent, params: PixelParams = {}, w: PixelWindow | undefined = globalThis.window as PixelWindow | undefined): string | null {
  if (!(EVENTOS_ESTRATEGA as readonly string[]).includes(event)) return null // nunca ViewContent ni Purchase
  if (!isPixelId(id) || w?.__eiaPixelE !== id || !w.fbq || !hasMarketingConsent(w.document)) return null
  const eventID = newEventId()
  w.fbq('trackSingle', id, event, params, { eventID })
  return eventID
}

/** Avisa que se abre el checkout de `key` (para los links que no salen directo). */
export function announceCheckout(key: CheckoutKey, w: Window | undefined = globalThis.window): void {
  w?.dispatchEvent(new CustomEvent<CheckoutKey>(CHECKOUT_EVENT, { detail: key }))
}

/** Valor y moneda de cada botón, si se conocen. */
export type CheckoutValues = Partial<Record<CheckoutKey, { value: number; currency: string }>>

export const CHECKOUT_NAMES: Record<CheckoutKey, string> = { a: 'Acceso Creador', b: 'Acceso Estratega' }

/** Los parámetros de InitiateCheckout para `key` (moneda en mayúsculas; sin valor si no se conoce). */
export function checkoutParams(key: CheckoutKey, values: CheckoutValues): PixelParams {
  const p: PixelParams = { content_name: CHECKOUT_NAMES[key], content_ids: [key === 'a' ? 'acceso-creador' : 'acceso-estratega'], content_type: 'product', num_items: 1 }
  const v = values[key]
  if (v && Number.isFinite(v.value) && v.value > 0 && /^[a-z]{3}$/i.test(v.currency)) {
    p.value = v.value
    p.currency = v.currency.toUpperCase()
  }
  return p
}
