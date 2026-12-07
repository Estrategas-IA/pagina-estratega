import { VentaV2, preciosEstratega } from './VentaV2'
import { paletaVenta } from './paletas-venta'
import { AceptacionCreador } from './AceptacionCreador'
import type { Locale } from '@/app/lib/content-shared'
import { LangSwitch } from '@/app/components/LangSwitch'
import { ConsentBanner } from '@/app/components/ConsentBanner'
import { LangWelcome } from '@/app/components/LangWelcome'
import { MetaPixel } from '@/app/components/MetaPixel'
import { isPixelId } from '@/app/lib/estratega-pixel'
import { checkoutWhop } from '@/app/lib/links'
import { estratega } from '@/estratega.config'
import { PRECIO_ACCESO_CREADOR, PRECIO_ACCESO_ESTRATEGA } from '@/precios-oficiales'

// Acceso Estratega (data-l="b") sale directo a Whop; Acceso Creador (data-l="a") pasa antes por la aceptación de los
// documentos legales (AceptacionCreador), que avisa al Pixel recién cuando abre el checkout.
const DIRECTOS_E: ('a' | 'b')[] = ['b']

// La misma página de venta de Estrategas IA (la de cada Estratega en la plataforma), con tus datos de estratega.config.ts.
// `locale`: el idioma de quien visita (lo elige en la página); tu nombre y tus links quedan igual en los tres idiomas.
export function SalesPage({ locale = 'es' }: { locale?: Locale }) {
  const linkA = checkoutWhop(estratega.links.creador)
  const linkB = checkoutWhop(estratega.links.estratega)
  const pixel = isPixelId(estratega.pixelMeta.trim()) ? estratega.pixelMeta.trim() : ''
  const nombre = estratega.nombre.trim()
  return (
    <>
      <VentaV2 links={{ a: linkA, b: linkB }} precios={preciosEstratega(PRECIO_ACCESO_CREADOR)} locale={locale} estratega={{ nombre, reporte: false, paleta: paletaVenta(estratega.paleta) }} />
      <LangSwitch locale={locale} />
      {/* Primero el idioma (solo la primera visita) y después el aviso de cookies, ya en ese idioma. */}
      <LangWelcome locale={locale} />
      <ConsentBanner locale={locale} waitForLang />
      {/* Tu Pixel de Meta, solo si la persona acepta las cookies. */}
      <MetaPixel content={{ content_name: 'pagina-estratega', content_ids: ['pagina-estratega'], content_type: 'product' }} direct={DIRECTOS_E} values={{ a: { value: PRECIO_ACCESO_CREADOR, currency: 'USD' }, b: { value: PRECIO_ACCESO_ESTRATEGA, currency: 'USD' } }} estratega={pixel} />
      {/* Aceptación de Términos, Privacidad y Devoluciones antes del checkout del Acceso Creador. */}
      {linkA && <AceptacionCreador checkoutA={linkA} locale={locale} />}
    </>
  )
}
