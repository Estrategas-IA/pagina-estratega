import './v2/venta-v2.css'
import { HOME_VARS } from './home-palette'
import { copyV2 } from './v2/copy-v2'
import { s } from './v2/ui'
import { Hero } from './v2/Hero'
import { Caminos, Equipo, Formatos, ParaTi, SinEditores, SinPerseguir, Sistema } from './v2/Contenido'
import { Accesos, BarraCompra, Cierre, Costo, Pie, Preguntas, Todo, type Precios } from './v2/Compra'
import { VideosDiferidos } from './v2/VideosDiferidos'
import { BarraFija, RevealObserver, Progreso, RutaProgreso, Toques } from './v2/Movimiento'
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/app/lib/content-shared'
import { legalPdfHref } from '@/app/lib/legal-links'
import { ui } from '@/app/lib/ui-i18n'
import type { PagePaletteId } from '@/app/lib/portfolio-rules'
import { paletaCss } from './paletas-venta'
import { LAUNCH_PRICE_USD, NORMAL_PRICE_USD } from '@/config/launch'
import { mediosView, type MediosVenta } from '@/app/lib/venta-medios-shared'

// El fondo del body es el de la página (sin la grilla de las páginas sueltas) y las variables de la paleta de la marca
// (home-palette.ts) quedan en :root para el aviso de cookies, que las lee.
const BODY = 'body{background:var(--mantequilla)!important;color:var(--espresso)!important;line-height:normal}'
// En la página de un Estratega el body va con los colores literales de su paleta (paletaCss), no con estos.

/** Filtros SVG del diseño: `wall` (textura de pared) y el «goo» que redondea la letra de los títulos, uno por tamaño
 *  (el desenfoque crece con la letra para que el redondeo se vea igual): `goo-eb` títulos chicos, `goo-h2` títulos de
 *  sección y `goo-h1` el título del inicio; en el celular, con la letra más chica, `goo-s` y `goo-h2s` (si no, el
 *  goo se come los puntos y lo fino). Van al inicio del contenido.
 *  El desvío es el de las piezas de Whop (design/whop): ~2–3 % del tamaño de la letra. Más fuerte, las letras se funden y
 *  el título se lee peor. */
function Filtros() {
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <filter id="wall" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={4} seed={7} result="plaster" /><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} result="fine" /><feBlend in="plaster" in2="fine" mode="multiply" result="mix" /><feColorMatrix in="mix" type="saturate" values="0" /></filter>
        <filter id="goo-eb" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation=".7" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
        <filter id="goo-h2" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.3" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
        <filter id="goo-s" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation=".55" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
        <filter id="goo-h2s" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation=".9" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
        <filter id="goo-h1" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.8" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
      </defs>
    </svg>
  )
}

/** Precios de la página de un Estratega (y de su vista previa): Acceso Estratega al precio normal, sin la promo de
 *  lanzamiento de la portada. */
export const preciosEstratega = (priceA: number): Precios => ({ creador: priceA, normal: NORMAL_PRICE_USD, lanzamiento: LAUNCH_PRICE_USD, promo: false })

/** Lo que cambia de la página v2 según quién vende. La portada `/` no pasa nada de esto; la página de cada Estratega sí. */
export interface Estratega {
  /** El nombre que eligió en el panel: su marca «Estratega {nombre}» va en el lugar del logo, en el menú y en el pie. */
  nombre: string
  /** Lugar de «Reportar esta página» en el pie (lo monta ReportePie). Falso en la vista previa del panel. */
  reporte: boolean
  /** Vista previa del panel (/vista/estratega): los botones de compra van a #accesos y se quedan en la página (sin
   *  target ni rel). En /e/ es falso: los checkouts abren en otra pestaña con nofollow. */
  vista?: boolean
  /** Su paleta (paletas-venta.ts): viste toda la página. Sin paleta guardada llega la primera (Durazno), nunca el look
   *  oficial de la portada. */
  paleta: PagePaletteId
}

/**
 * La página de venta v2 (design/venta-v2/pagina_venta_v2.html): las 14 secciones en el mismo orden, con su movimiento.
 * Presentacional y la misma para `/`, `/e/[slug]` y la vista previa del panel: los precios, los links (ya validados) y
 * el idioma los decide el servidor. Un link vacío no muestra su botón; si no hay ninguno, el pie avisa que la página
 * todavía no está activa. `id="plantilla"` es donde el Pixel (MetaPixel) y AceptacionCreador buscan los botones de
 * compra (`a[data-l]`).
 */
export function VentaV2({ links, precios, locale = 'es', estratega, medios }: { links: { a: string; b: string }; precios: Precios; locale?: Locale; estratega?: Estratega; medios?: MediosVenta }) {
  const c = copyV2(locale)
  // Medios del admin «Página de venta» (getMediosVenta). Sin ellos, los de siempre (demostraciones y «Llega pronto»).
  // Los mismos en la portada, en /e/[slug] y en la vista previa del panel: hero (en el lugar de los 3 celulares) y accesos.
  const lc: Locale = isLocale(locale) ? locale : DEFAULT_LOCALE
  const m = medios ?? mediosView(null, 1, lc)
  const t = ui(locale)
  const legal = { priv: legalPdfHref('privacidad', locale), terms: legalPdfHref('terminos', locale) }
  const inactiva = !links.a && !links.b ? t('sp.inactive') : undefined
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: estratega ? HOME_VARS : HOME_VARS + BODY }} />
      {/* La paleta del Estratega: sus variables bajo .v2.paleta-<id> y el body con su Crema y su tinta (paletaCss). La
          portada no lleva ninguna. */}
      {estratega && <style dangerouslySetInnerHTML={{ __html: paletaCss(estratega.paleta) }} />}
      <div id="plantilla" className={estratega ? `v2 paleta-${estratega.paleta} luz` : 'v2'} style={s('font-family: var(--font-texto); color: var(--espresso); background: var(--crema); overflow-x: hidden')}>
        <Filtros />
        <Hero c={c} creador={precios.creador} nombre={estratega?.nombre} medio={m.hero} locale={lc} />
        <Caminos c={c} />
        <Formatos c={c} m={m.showcase} />
        <ParaTi c={c} />
        <SinPerseguir c={c} />
        <Sistema c={c} />
        <SinEditores c={c} />
        <Equipo c={c} />
        <Costo c={c} />
        <Todo c={c} precios={precios} videos={m.accesos} locale={lc} />
        <Accesos c={c} precios={precios} links={links} externos={!!estratega && !estratega.vista} />
        <Preguntas c={c} />
        <Cierre c={c} />
        <Pie c={c} legal={legal} prefs={t('ck.prefs')} locale={locale} nombre={estratega?.nombre} metodo={estratega ? t('sp.method') : undefined} reporte={estratega?.reporte} nota={inactiva} />
        <BarraCompra c={c} precios={precios} />
      </div>
      <VideosDiferidos />
      {/* Entradas al bajar, barra fija de compra y la línea de la ruta de reventa (todo con IntersectionObserver). */}
      <RevealObserver />
      <BarraFija />
      <RutaProgreso />
      <Toques />
      <Progreso />
    </>
  )
}
