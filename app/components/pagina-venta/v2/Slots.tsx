import type { Locale } from '@/app/lib/content-shared'
import type { MediosVenta, MedioVideo } from '@/app/lib/venta-medios-shared'
import type { CopyV2 } from './copy-v2'
import { s } from './ui'
import { VideoVenta } from './VideoVenta'

// Los dos lugares nuevos de la portada para los videos que explican (se cargan desde el admin «Página de venta»):
// - hero: qué es Estrategas IA, en el lugar de los 3 celulares (la portada ya no los lleva) y antes de la cinta;
// - accesos: en «Todo lo que te llevas», antes de sus dos tarjetas: 1 video para los dos accesos o 2 (uno encima de cada
//   tarjeta, con la misma base flex para que queden alineados sin tocar el flex de las tarjetas).
// Videos de venta HORIZONTALES (16:9): pantallas con las mismas sombras, vidrio y variables que el resto de la página.
// Sin autoplay (VideoVenta).

const TX: Record<Locale, { que: string; ambos: string }> = {
  es: { que: 'Qué es Estrategas IA', ambos: 'Los dos accesos, explicados' },
  en: { que: 'What Estrategas IA is', ambos: 'Both plans, explained' },
  pt: { que: 'O que é a Estrategas IA', ambos: 'Os dois acessos, explicados' },
}

/** Pantalla horizontal (16:9) de los videos de venta: ancho `w` como tope y el 100 % de su lugar en pantallas chicas. */
const PANTALLA = (w: number, bg: string) => `position: relative; overflow: hidden; width: 100%; max-width: ${w}px; aspect-ratio: 16 / 9; border-radius: 28px; background: ${bg}; box-shadow: 0 30px 60px rgba(0,0,0,.45), 0 0 0 1px rgba(var(--p-mant-rgb, 245,239,198),.18)`
const CHIP = 'display: inline-flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; padding: 10px 18px; border-radius: 999px'

export function HeroSlot({ medio, locale }: { medio: MedioVideo; locale: Locale }) {
  return (
    <div className="slot-venta slot-hero rv-up" data-slot="hero" style={s('display: flex; justify-content: center; width: 100%')}>
      <div style={s(PANTALLA(880, 'linear-gradient(160deg,var(--p-esp-l, #5A3A31),var(--espresso-2))'))}>
        <VideoVenta medio={medio} titulo={TX[locale].que} locale={locale} />
      </div>
    </div>
  )
}

/** Los videos de los accesos, en «Todo lo que te llevas» antes de sus dos tarjetas (sección clara). Con 2 videos, el mismo
 *  orden y la misma base flex que esas tarjetas: Acceso Creador a la izquierda y Acceso Estratega a la derecha (460px). */
export function AccesosVideos({ v, c, locale }: { v: MediosVenta['accesos']; c: CopyV2; locale: Locale }) {
  const tx = TX[locale]
  const bg = 'linear-gradient(165deg,var(--espresso-2) 0%,var(--espresso) 100%)'
  const chip = s(`${CHIP}; color: var(--burdeos)`)
  if (v.modo === 1) {
    return (
      <div className="slot-venta slot-accesos rv-up" data-slot="accesos" data-modo="1" style={s('display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%')}>
        <span className="glass-light" style={chip}>{tx.ambos}</span>
        <div style={s(PANTALLA(760, bg))}><VideoVenta medio={v.ambos} titulo={tx.ambos} locale={locale} /></div>
      </div>
    )
  }
  const dos: Array<[string, string, MedioVideo]> = [['c', c.todo.creador, v.creador], ['e', c.todo.estratega, v.estratega]]
  return (
    <div className="slot-venta slot-accesos" data-slot="accesos" data-modo="2" style={s('display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start')}>
      {dos.map(([plan, nombre, medio], i) => (
        <div key={plan} className="rv-up" data-plan={plan} style={s(`--i: ${i}; flex: 1 1 460px; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 16px`)}>
          <span className="glass-light" style={chip}>{nombre}</span>
          <div style={s(PANTALLA(640, bg))}><VideoVenta medio={medio} titulo={nombre} locale={locale} /></div>
        </div>
      ))}
    </div>
  )
}
