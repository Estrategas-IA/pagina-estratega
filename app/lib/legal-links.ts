// Los 3 documentos legales de Estrategas IA por idioma. Se abren desde el sitio oficial, así siempre ves la versión
// vigente (si Estrategas IA los actualiza, tu página ya muestra los nuevos). Español: el original, el que prevalece.
import type { Locale } from './content-shared'
import { SITIO_OFICIAL } from '@/precios-oficiales'

export const LEGAL_DOCS = ['terminos', 'privacidad', 'devoluciones'] as const
export type LegalDoc = (typeof LEGAL_DOCS)[number]

const LOCALES: readonly Locale[] = ['es', 'en', 'pt']

/** El idioma pedido si es uno de los tres; si no, español. */
export function legalLocale(v: unknown): Locale {
  return (LOCALES as readonly unknown[]).includes(v) ? (v as Locale) : 'es'
}

/** El nombre del PDF en la URL: `terminos.pdf` en español, `terminos.en.pdf` en inglés. */
export function legalPdfName(doc: LegalDoc, locale: unknown): string {
  const l = legalLocale(locale)
  return l === 'es' ? `${doc}.pdf` : `${doc}.${l}.pdf`
}

/** La URL del PDF de ese documento en ese idioma. */
export function legalPdfHref(doc: LegalDoc, locale: unknown): string {
  return `${SITIO_OFICIAL}/legal/${legalPdfName(doc, locale)}`
}
