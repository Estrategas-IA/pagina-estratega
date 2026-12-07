import { fill, usd, type CopyV2 } from './copy-v2'
import { Blob, Check, Logo, STAR, Video, Wall, palabras, rico, s } from './ui'
import { Puntos } from './Movimiento'
import { HeroSlot } from './Slots'
import type { Locale } from '@/app/lib/content-shared'
import type { MedioVideo } from '@/app/lib/venta-medios-shared'

// Sección 01 · Hero (inicio): menú de vidrio, título, «Hechos por ti.», botones con «Desde US$199 · Pago único», los
// 4 caminos, 3 celulares con videos reales y la cinta de formatos. En el celular los celulares van justo después de los
// botones (venta-v2.css ordena las piezas).
// Los colores van con variables --h-* (con el color de siempre de respaldo): la portada las define en venta-v2.css para
// el inicio en Mantequilla; la página de un Estratega no las define y queda en el vino de su paleta.

const NAV_LINK = s('color: var(--crema); text-decoration: none')
const CHIP = s('padding: 12px 18px; border-radius: 999px; font-size: 15px; color: var(--h-tx, var(--crema))')
const CHECK_ROW = s('display: inline-flex; gap: 8px; align-items: center')
const STICKER = 'position: absolute; left: 14px; top: 16px; font-size: 13px; font-weight: 700; padding: 8px 12px; border-radius: 999px'

/** Los 3 celulares: mismo orden, tamaño, giro y desfase que el HTML; cada uno con su video real.
 *  Las direcciones no se repiten en la página (Chrome traba la segunda copia de un archivo mientras baja la primera). */
const CELULARES = [
  { r: '-5deg', delay: '0s', w: 200, bg: 'linear-gradient(160deg,var(--p-esp-l, #5A3A31),var(--espresso-2))', mb: '', joya: false, video: 'v4' },
  { r: '0deg', delay: '1.2s', w: 250, bg: 'linear-gradient(160deg,var(--p-vivo, #7A1418),var(--p-hondo, #3A0A0D))', mb: ' margin-bottom: 36px', joya: true, video: 'v1' },
  { r: '5deg', delay: '2.4s', w: 200, bg: 'linear-gradient(160deg,var(--celeste),var(--p-cel-d, #6F86A2))', mb: '', joya: false, video: 'veluma-despues' },
]

/** `nombre`: el del Estratega (/e/ y la vista previa), en el lugar del logo. La portada no lo pasa.
 *  `medio`: el video de venta que explica qué es Estrategas IA (portada, /e/ y la vista previa; admin «Página de venta»). Reemplaza a
 *  los 3 celulares. */
export function Hero({ c, creador, nombre, medio, locale = 'es' }: { c: CopyV2; creador: number; nombre?: string; medio?: MedioVideo; locale?: Locale }) {
  const h = c.hero
  return (
    <section className="dark hero-v2" style={s('position: relative; overflow: hidden; background: var(--h-bg, linear-gradient(165deg,var(--p-hero-a, #651219) 0%,var(--burdeos) 45%,var(--p-hondo, #350A0D) 100%)); color: var(--h-tx, var(--crema))')}>
      <Blob at="left: -260px; top: -300px" size={1000} c="var(--h-blob1, rgba(var(--p-vivo-rgb, 122,20,24),.92))" d={16} />
      <Blob at="right: -280px; top: 260px" size={1000} c="var(--h-blob2, rgba(var(--p-mant-rgb, 245,239,198),.16))" d={20} />
      <Wall />
      <div className="hero-pad gap-big" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 24px 28px 80px; display: flex; flex-direction: column; gap: 60px')}>
        <nav className="glass" aria-label={c.nav.aria} style={s('display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 10px 10px 10px 24px; border-radius: 999px')}>
          <Logo nombre={nombre} />
          <div className="navlinks" style={s('display: flex; gap: 24px; font-size: 15px; white-space: nowrap')}>
            <a href="#caminos" style={NAV_LINK}>{c.nav.caminos}</a><a href="#formatos" style={NAV_LINK}>{c.nav.formatos}</a><a href="#sistema" style={NAV_LINK}>{c.nav.sistema}</a><a href="#equipo" style={NAV_LINK}>{c.nav.equipo}</a><a href="#accesos" style={NAV_LINK}>{c.nav.accesos}</a>
          </div>
          <a href="#accesos" className="jewel" style={s('flex-shrink: 0; white-space: nowrap; text-decoration: none; font-weight: 700; font-size: 15px; padding: 14px 24px; border-radius: 999px')}>{c.ingresar}</a>
        </nav>
        <div className="hero-tx" style={s('display: flex; flex-direction: column; align-items: center; text-align: center; gap: 26px')}>
          <span className="glass" style={s('display: inline-flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; color: var(--h-acc, var(--mantequilla)); padding: 10px 18px; border-radius: 999px')}><span className="pulse" style={s('width: 8px; height: 8px; border-radius: 50%; background: var(--celeste)')} />{h.tag}</span>
          <h1 style={s('margin: 0; display: flex; flex-direction: column; align-items: center; gap: 4px')}>
            {/* La animación de entrada va en el contenedor (.load) y el goo en su hijo, que queda quieto. */}
            <span className="load" style={s('animation-delay: .05s')}><span className="hero-h1a" style={s('display: block; font-weight: 900; line-height: 1.05; letter-spacing: .02em; color: var(--h-tx, var(--crema))')}>{palabras(h.h1a)}</span></span>
            <span className="load" style={s('animation-delay: .15s')}><span className="hero-h1b" style={s('display: block; font-weight: 900; text-transform: uppercase; line-height: 1.12; letter-spacing: .03em; color: var(--h-em, var(--celeste))')}>{palabras(h.h1b)}</span></span>
          </h1>
          <span style={s('position: relative; display: inline-flex; flex-direction: column; align-items: center; transform: rotate(-3deg); margin-top: -6px')}>
            <span className="hechos">{h.hechos}</span>
            <svg aria-hidden="true" width="100%" height="26" viewBox="0 0 400 26" preserveAspectRatio="none" style={s('margin-top: -4px')}><path className="draw" d="M6 18 C 90 4, 200 6, 394 12" fill="none" style={{ stroke: 'var(--h-em, var(--celeste))' }} strokeWidth="7" strokeLinecap="round" /></svg>
            <svg aria-hidden="true" className="twinkle" width="30" height="30" viewBox="0 0 24 24" style={s('position: absolute; right: -34px; top: -14px')}><path d={STAR} style={{ fill: 'var(--h-acc, var(--mantequilla))' }} /></svg>
            <svg aria-hidden="true" className="twinkle" width="18" height="18" viewBox="0 0 24 24" style={s('position: absolute; left: -26px; bottom: 4px; animation-delay: 1.2s')}><path d={STAR} style={{ fill: 'var(--h-em, var(--celeste))' }} /></svg>
          </span>
          <p className="lead hero-lead" style={s('margin: 0; font-size: 20px; line-height: 1.6; color: var(--h-tx, var(--crema))')}>{h.lead}</p>
          <div className="hero-ctas" style={s('display: flex; gap: 14px; flex-wrap: wrap; justify-content: center; margin-top: 6px')}>
            <a href="#accesos" className="jewel" style={s('text-decoration: none; font-weight: 700; font-size: 17px; padding: 19px 34px; border-radius: 999px')}>{c.ingresar}</a>
            <a href="#formatos" className="glass" style={s('text-decoration: none; color: var(--h-tx, var(--crema)); font-weight: 600; font-size: 17px; padding: 19px 30px; border-radius: 999px; display: inline-flex; align-items: center; gap: 10px')}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ stroke: 'var(--h-tx, var(--crema))' }} strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M10 8l6 4-6 4z" style={{ fill: 'var(--h-tx, var(--crema))' }} /></svg>{h.ver}
            </a>
          </div>
          <p className="hero-desde" style={s('margin: -4px 0 0; font-size: 15px; font-weight: 600; color: var(--h-tx, var(--crema))')}>{fill(c.mcta.desde, { creador: usd(creador) })} · {c.accesos.garantias[0]}</p>
          <p className="hero-wa" style={s('margin: 0; font-family: var(--font-serif); font-style: italic; font-size: 26px; color: var(--h-acc, var(--mantequilla))')}>{h.whatsapp}</p>
          <div className="m-chips" style={s('display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; max-width: 920px')}>
            {h.chips.map((t, i) => (
              <span key={i} className="glass lift" style={CHIP}><strong style={{ color: 'var(--h-em, var(--celeste))' }}>{i + 1}</strong>{'  '}{rico(t, { strong: { color: 'var(--h-acc, var(--mantequilla))' } })}</span>
            ))}
          </div>
          <div className="hero-checks" style={s('display: flex; gap: 26px; flex-wrap: wrap; justify-content: center; font-size: 14px; color: var(--h-tx, var(--crema))')}>
            {h.checks.map(t => <span key={t} style={CHECK_ROW}><Check size={16} color="var(--h-em, var(--celeste))" width={2.4} />{t}</span>)}
          </div>
        </div>
        {/* El video de venta horizontal va en el lugar de los 3 celulares (también en el celular, justo después de los
            botones), en la portada y en la página de cada Estratega. Los celulares quedan solo si no llega `medio`. */}
        {medio ? <HeroSlot medio={medio} locale={locale} /> : (
          <>
            <div id="hero-fonos" className="m-scroll m-phones" style={s('display: flex; gap: 22px; justify-content: center; align-items: flex-end; flex-wrap: wrap')}>
              {CELULARES.map((p, i) => (
                <div key={p.video} className="float" style={s(`--r: ${p.r}; animation-delay: ${p.delay}; position: relative; width: ${p.w}px; aspect-ratio: 9 / 16; border-radius: 30px; background: ${p.bg}; box-shadow: 0 30px 60px rgba(0,0,0,.5), 0 0 0 1px rgba(var(--p-mant-rgb, 245,239,198),.18); display: flex; align-items: center; justify-content: center;${p.mb}`)}>
                  <Video src={`/plantillas/v/${p.video}.mp4`} poster={`/plantillas/v/${p.video}.jpg`} />
                  <span className={p.joya ? 'jewel' : 'glass'} style={s(`${STICKER}; color: ${p.joya ? 'var(--burdeos)' : 'var(--h-tx, var(--crema))'}`)}>{h.stickers[i]}</span>
                </div>
              ))}
            </div>
            <Puntos para="hero-fonos" n={CELULARES.length} label={c.extra.puntos} tono="oscuro" />
          </>
        )}
      </div>
      <div style={s('position: relative; border-top: 1px solid rgba(var(--p-mant-rgb, 245,239,198),.12); border-bottom: 1px solid rgba(var(--p-mant-rgb, 245,239,198),.12); padding: 22px 0; overflow: hidden; background: var(--h-cinta, rgba(var(--p-vino-rgb, 77,14,18),.35))')}>
        <div className="track">
          {[...h.cinta, ...h.cinta].map((t, i) => (
            <span key={i} aria-hidden={i >= h.cinta.length || undefined} style={s('display: inline-flex; align-items: center; gap: 14px; font-family: var(--font-serif); font-style: italic; font-size: 34px; color: var(--h-cinta-tx, var(--crema)); white-space: nowrap')}>
              {t}<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24"><path d={STAR} style={{ fill: 'var(--h-cinta-star, var(--mantequilla))' }} /></svg>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
