// Textos de la portada v2 (design/venta-v2/pagina_venta_v2.html) en es / en / pt. Mismo sistema que copy.json de la
// plantilla: un JSON por idioma y, si un idioma no existe, el español. El español es el texto exacto del HTML aprobado;
// el inglés y el portugués, traducciones fieles. Los nombres de los productos son marca y van en español en los tres
// idiomas: «Acceso Creador», «Acceso Estratega», «Academia Creador», «Academia Estratega» (y «el Creador», «1.000 Estrategas»).
// Marcas dentro del texto (para que cada idioma ordene la frase a su manera): `*así*` es la frase en itálica de color del
// título y `**así**` va en negrita. `{creador}`, `{normal}`, `{ahorro}` y `{year}` los pone el código (precios de config).
import COPY from './copy-v2.json'
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/app/lib/content-shared'

export type CopyV2 = (typeof COPY)['es']

const DICTS: Record<Locale, CopyV2> = COPY

/** Los textos del idioma pedido (si no es un idioma de la app, español). */
export function copyV2(locale: unknown): CopyV2 {
  return DICTS[isLocale(locale) ? locale : DEFAULT_LOCALE]
}

/** Reemplaza `{clave}` por su valor. */
export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

/** Precio como lo escribe el diseño: «US$199». */
export const usd = (n: number) => `US$${n}`
