// Puro (sin React): cuándo sale la bienvenida de idioma (LangWelcome) en las páginas de venta (/ y /e/[slug]).
// No hay un sistema de idioma nuevo: la elección es la misma cookie `locale` del selector ES / EN / PT (locale.ts). Si
// esa cookie existe, la persona ya eligió (o cerró la bienvenida, que guarda el idioma actual) y no vuelve a salir.
// Orden con el aviso de cookies: mientras la bienvenida está pendiente el aviso espera; sale después, ya en el idioma
// elegido (al elegir otro idioma la página se recarga y el aviso aparece recién en la página nueva).
import { isLocale, type Locale } from './content-shared'

/** Parámetro de la URL con un idioma explícito (?lang=en): con él no se pregunta. */
export const LANG_PARAM = 'lang'
/** Se dispara en `window` cuando la bienvenida se cierra o se elige un idioma. */
export const LANG_WELCOME_EVENT = 'eia:lang-welcome'

/** Rutas donde nunca sale: el panel y el login. */
const NUNCA = /^\/(dashboard|login)(\/|$)/
const TIENE_IDIOMA = /(?:^|;\s*)locale=(es|en|pt)(?:;|$)/

/** true si hay que preguntar el idioma: sin cookie `locale`, sin ?lang= válido y fuera del panel y del login. */
export function langWelcomeNeeded({ pathname, search, cookie }: { pathname: string; search: string; cookie: string }): boolean {
  if (NUNCA.test(pathname)) return false
  if (isLocale(new URLSearchParams(search).get(LANG_PARAM))) return false
  return !TIENE_IDIOMA.test(cookie)
}

/** El primer idioma del navegador que tenemos (es-MX → es, pt-BR → pt); si ninguno, `fallback`. */
export function preferredLocale(languages: readonly string[] | undefined, fallback: Locale): Locale {
  for (const l of languages ?? []) {
    const base = String(l).toLowerCase().split(/[-_]/)[0]
    if (isLocale(base)) return base
  }
  return fallback
}

let recargando = false
/** Eligió otro idioma y la página se está recargando: el aviso de cookies sigue esperando hasta la página nueva. */
export function markLangReloading(): void { recargando = true }
/** Solo para los tests. */
export function resetLangWelcome(): void { recargando = false }

/** ¿La bienvenida sigue pendiente en este navegador? (en el servidor, false). */
export function readLangWelcomePending(doc: Document | undefined = globalThis.document): boolean {
  if (recargando) return true
  try {
    return !!doc && langWelcomeNeeded({ pathname: doc.location.pathname, search: doc.location.search, cookie: doc.cookie })
  } catch { return false }
}

export function notifyLangWelcome(win: Window | undefined = globalThis.window): void {
  win?.dispatchEvent(new Event(LANG_WELCOME_EVENT))
}

export function subscribeLangWelcome(cb: () => void, win: Window | undefined = globalThis.window): () => void {
  if (!win) return () => {}
  win.addEventListener(LANG_WELCOME_EVENT, cb)
  return () => win.removeEventListener(LANG_WELCOME_EVENT, cb)
}
