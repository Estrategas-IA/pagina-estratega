// Puro (sin server-only, sin React): la decisión sobre las cookies de medición y publicidad (Meta Pixel) de quien visita
// las páginas de venta (/ y /e/). Se guarda en una cookie propia, `eia_consent=granted|denied`, 6 meses, sin datos
// personales. Sin cookie (o con un valor inválido) no hay decisión: el aviso se muestra y no se carga nada de Meta.
//
// MetaPixel (app/components/MetaPixel.tsx) carga solo si hasMarketingConsent() (o useConsent() === 'granted') y escucha
// CONSENT_EVENT para cargarlo en cuanto la persona acepta, sin recargar. Nunca en el panel, admin, /v, /legal ni /c.

export const CONSENT_COOKIE = 'eia_consent'
/** 6 meses (180 días); después se vuelve a preguntar. */
export const CONSENT_MAX_AGE_S = 60 * 60 * 24 * 180
/** Se dispara en `window` cada vez que cambia la decisión (detail: 'granted' | 'denied'). */
export const CONSENT_EVENT = 'eia:consent'
/** Pide abrir el aviso para cambiar la decisión (lo dispara «Preferencias de cookies»). */
export const CONSENT_OPEN_EVENT = 'eia:consent-open'
/** Cualquier elemento con este atributo abre el aviso al hacer clic (el pie de la plantilla es HTML, no React). */
export const CONSENT_OPEN_ATTR = 'data-consent-open'
/**
 * Variable CSS en <html> mientras el aviso está visible: su alto real + 24px (12 de margen abajo + 12 de aire); al
 * cerrarse se borra. El LangSwitch la vigila como señal para volver a medir y subir por encima del aviso (o bajar).
 */
export const CONSENT_LIFT_VAR = '--ck-lift'

export type Consent = 'granted' | 'denied'

/** La decisión dentro de un header Cookie (o `document.cookie`); null si no hay o no es válida. */
export function parseConsent(cookieHeader: string): Consent | null {
  const m = /(?:^|;\s*)eia_consent=([^;]*)/.exec(cookieHeader)
  return m?.[1] === 'granted' || m?.[1] === 'denied' ? m[1] : null
}

/** La decisión de este navegador; null si todavía no decidió (o si no hay documento). */
export function readConsent(doc: Document | undefined = globalThis.document): Consent | null {
  try { return doc ? parseConsent(doc.cookie) : null } catch { return null }
}

/** true solo si quien visita aceptó. Sin decisión, rechazado o en el servidor: false. */
export function hasMarketingConsent(doc?: Document): boolean {
  return readConsent(doc) === 'granted'
}

/** Guarda la decisión (todo el sitio, 6 meses, SameSite=Lax, Secure en https) y avisa con CONSENT_EVENT. */
export function writeConsent(value: Consent, doc: Document = document): void {
  const v: Consent = value === 'granted' ? 'granted' : 'denied'
  const secure = doc.location?.protocol === 'https:' ? '; Secure' : ''
  doc.cookie = `${CONSENT_COOKIE}=${v}; Path=/; Max-Age=${CONSENT_MAX_AGE_S}; SameSite=Lax${secure}`
  doc.defaultView?.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: v }))
}

/** Escucha los cambios de decisión. Devuelve la función para dejar de escuchar. */
export function subscribeConsent(cb: (value: Consent) => void, win: Window | undefined = globalThis.window): () => void {
  if (!win) return () => {}
  const h = (ev: Event) => cb((ev as CustomEvent<Consent>).detail)
  win.addEventListener(CONSENT_EVENT, h)
  return () => win.removeEventListener(CONSENT_EVENT, h)
}

/** Abre el aviso para cambiar la decisión. */
export function openConsentPreferences(win: Window | undefined = globalThis.window): void {
  win?.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}
