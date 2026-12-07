// Puro (sin server-only): idioma elegido en el selector (panel o página pública). Se guarda en una cookie que el
// servidor lee, así las páginas del servidor (panel, portada, /e/, /c/) salen en ese idioma. Es el idioma de quien
// mira, nunca el del dueño de una página. Sin cookie o con un valor inválido → 'es' (no se mira Accept-Language).
import { DEFAULT_LOCALE, isLocale, type Locale } from './content-shared'

export const LOCALE_COOKIE = 'locale'
export const ONE_YEAR_S = 60 * 60 * 24 * 365

/** Lo que haya en la cookie → un idioma válido; cualquier otra cosa (vacío, inválido) → 'es'. */
export function parseLocaleCookie(v: unknown): Locale {
  return isLocale(v) ? v : DEFAULT_LOCALE
}

/** El idioma dentro de un header Cookie (o `document.cookie`). */
export function readLocaleCookie(cookieHeader: string): Locale {
  const m = /(?:^|;\s*)locale=([^;]*)/.exec(cookieHeader)
  return parseLocaleCookie(m?.[1])
}

/** `?lang=` de la URL (los anuncios lo traen): es | en | pt; cualquier otra cosa (vacío, inválido, repetido) → null. */
export function localeFromSearch(search: URLSearchParams): Locale | null {
  const all = search.getAll('lang')
  return all.length === 1 && isLocale(all[0]) ? all[0] : null
}

/** El idioma del navegador actual según la cookie (para piezas que no reciben el idioma del servidor). */
export function readLocaleFromDocument(doc: Document): Locale {
  try { return readLocaleCookie(doc.cookie) } catch { return DEFAULT_LOCALE }
}

/** `<html lang>` = el idioma activo. Lo usa el selector al cambiar, así cambia ya, antes de recargar. */
export function applyHtmlLang(locale: Locale, doc: Document = document): void {
  try { doc.documentElement.lang = parseLocaleCookie(locale) } catch { /* sin documento */ }
}

/** Escribe la cookie (todo el sitio, un año) y pone `<html lang>` al momento. Solo acepta es | en | pt. */
export function writeLocaleCookie(locale: Locale, doc: Document = document): void {
  applyHtmlLang(locale, doc)
  const secure = doc.location?.protocol === 'https:' ? '; Secure' : ''
  doc.cookie = `${LOCALE_COOKIE}=${parseLocaleCookie(locale)}; Path=/; Max-Age=${ONE_YEAR_S}; SameSite=Lax${secure}`
}

/** Recarga para que las páginas del servidor lean el nuevo idioma. Aparte para poder reemplazarlo en los tests. */
export function reloadPage(): void {
  window.location.reload()
}

/**
 * `<html lang>` antes de pintar: lo pone un script en línea del layout raíz a partir de la cookie. El layout raíz no lee
 * cookies en el servidor (con cacheComponents haría dinámica toda la app, también las páginas estáticas).
 */
export const LANG_SCRIPT = `try{var m=/(?:^|;\\s*)locale=(es|en|pt)(?:;|$)/.exec(document.cookie);document.documentElement.lang=m?m[1]:'es'}catch(e){}`
