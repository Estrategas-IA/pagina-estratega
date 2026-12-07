import { fill, usd, type CopyV2 } from './copy-v2'
import type { ReactNode } from 'react'
import { Blob, CheckDot, Eb, H2, Logo, Orb, Play, Wall, rico, s } from './ui'
import { CONSENT_OPEN_ATTR } from '@/app/lib/consent'
import { REPORT_SLOT_ATTR } from '../pie'
import { LangSwitch } from '@/app/components/LangSwitch'
import { PlanDetalle, type DetallePlan } from './PlanDetalle'
import { AccesosVideos } from './Slots'
import type { MediosVenta } from '@/app/lib/venta-medios-shared'
import type { Locale } from '@/app/lib/content-shared'

// Secciones 09 a 14: Sin letra pequeña (costos), Todo lo que te llevas, Elige tu acceso (planes), Preguntas frecuentes,
// Cierre y Pie de página, más la barra fija de compra del celular.
// Los precios salen de config (los mismos que la portada mostraba antes) y los botones de compra van a los checkouts que
// decide el servidor (home-links.ts); `data-l` es lo que mira el Pixel para el InitiateCheckout.

export interface Precios {
  /** Acceso Creador (CREADOR_PRECIO). */
  creador: number
  /** Acceso Estratega al precio normal (NORMAL_PRICE_USD). */
  normal: number
  /** Acceso Estratega con la promo de lanzamiento (LAUNCH_PRICE_USD). */
  lanzamiento: number
  /** La promo sigue abierta: 275 con el 375 tachado y «−US$100 de lanzamiento». Si no, 375 normal. */
  promo: boolean
}

const VINO = 'linear-gradient(165deg,var(--p-hero-a, #651219) 0%,var(--burdeos) 45%,var(--p-hondo, #350A0D) 100%)'
/** Espresso para los planes: la tarjeta Burdeos del Estratega no va sobre Burdeos, y no repite el rojo del cierre. */
// Fondos de las secciones claras: en la portada, Mantequilla (venta-v2.css define --v2-claro); en la página de un
// Estratega quedan la Crema de su paleta.
const CLARO = 'var(--v2-claro, var(--crema))'
const CLARO_2 = 'var(--v2-claro-2, var(--crema-2))'
const ESPRESSO = 'linear-gradient(165deg,var(--espresso-2) 0%,var(--espresso) 50%,var(--espresso-profundo) 100%)'

/* ── 09 · Sin letra pequeña (costos) ─────────────────────────────────────────────────────────────────────────────── */

export function Costo({ c }: { c: CopyV2 }) {
  const t = c.costo
  return (
    <section id="costo" className="claro" style={s(`position: relative; overflow: hidden; background: ${CLARO}`)}>
      <Blob at="left: -240px; top: -200px" size={720} c="rgba(var(--p-vivo-rgb, 122,20,24),.10)" d={18} />
      <Blob at="right: 10%; bottom: -280px" size={680} c="var(--v2-blob, rgba(var(--p-cel-rgb, 165,188,214),.35))" d={22} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 110px 28px; display: flex; flex-wrap: wrap; gap: 40px; align-items: center')}>
        <div className="cab" style={s('flex: 1 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 18px')}>
          <Eb c="var(--burdeos)">{t.eb}</Eb>
          <H2 text={t.h2} size="clamp(42px, 4.8vw, 66px)" em="var(--burdeos)" />
          <p className="lead" style={s('margin: 0; font-size: 18px; line-height: 1.6; color: var(--espresso)')}>{t.lead}</p>
          <div style={s('display: flex; gap: 10px; flex-wrap: wrap')}>
            {t.pills.map(x => <span key={x} style={s('padding: 10px 16px; border-radius: 999px; font-size: 14px; font-weight: 600; background: var(--mantequilla); color: var(--burdeos); box-shadow: inset 0 0 0 1.5px rgba(var(--p-vino-rgb, 77,14,18),.6)')}>{x}</span>)}
          </div>
        </div>
        <div className="lift tj rv-up" style={s(`flex: 1 1 480px; min-width: 0; position: relative; border-radius: 34px; padding: 36px; overflow: hidden; background: ${VINO}; color: var(--crema); box-shadow: 0 30px 60px rgba(var(--p-vino-rgb, 77,14,18),.25)`)}>
          <Blob at="right: -120px; top: -140px" size={420} c="rgba(var(--p-cel-rgb, 165,188,214),.30)" d={16} />
          <Blob at="left: -140px; bottom: -180px" size={420} c="rgba(var(--p-vivo-rgb, 122,20,24),.92)" d={18} />
          <div style={s('position: relative; display: flex; flex-direction: column')}>
            <span style={s('font-size: 14px; color: var(--texto-oscuro-3)')}>{t.cuesta}</span>
            <span className="cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 66px; line-height: .95; padding-bottom: 10px')}><span className="goldtext num">{t.cifra}</span> <span style={s('font-family: var(--font-serif); font-weight: var(--peso-serif); font-style: italic; letter-spacing: 0; font-size: 1.3em; color: var(--celeste)')}>{t.usd}</span></span>
            {t.filas.map(f => (
              <div key={f.k} style={s('display: flex; justify-content: space-between; gap: 16px; padding: 16px 0; border-bottom: 1px solid rgba(var(--p-mant-rgb, 245,239,198),.14); font-size: 16px')}><span>{f.k}</span><strong style={s('color: var(--mantequilla); text-align: right')}>{f.v}</strong></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── 10 · Todo lo que te llevas ──────────────────────────────────────────────────────────────────────────────────── */

/** `videos`: los que explican los accesos, antes de las dos tarjetas (portada, /e/ y la vista previa; admin «Página de venta»). */
export function Todo({ c, precios, videos, locale = 'es' }: { c: CopyV2; precios: Precios; videos?: MediosVenta['accesos']; locale?: Locale }) {
  const t = c.todo
  const estratega = precios.promo ? precios.lanzamiento : precios.normal
  const item = (borde: string) => s(`display: flex; gap: 14px; align-items: flex-start; padding: 14px 0; border-bottom: 1px solid ${borde}`)
  const mas = { ver: c.extra.verTodo, menos: c.extra.verMenos }
  return (
    <section id="todo" className="claro" style={s(`position: relative; overflow: hidden; background: ${CLARO_2}`)}>
      <Blob at="right: -260px; top: -200px" size={760} c="var(--v2-blob, rgba(var(--p-cel-rgb, 165,188,214),.35))" d={20} />
      <Blob at="left: -260px; top: 40%" size={760} c="rgba(var(--p-vivo-rgb, 122,20,24),.10)" d={17} />
      <Blob at="left: 35%; bottom: -260px" size={640} c="rgba(var(--p-mant-rgb, 245,239,198),.85)" d={14} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 48px')}>
        <div className="cab" style={s('display: flex; flex-direction: column; gap: 16px; align-items: center; text-align: center')}>
          <Eb c="var(--burdeos)">{t.eb}</Eb>
          <H2 text={t.h2} size="clamp(44px, 5.2vw, 76px)" em="var(--burdeos)" center />
          <p className="lead" style={s('margin: 0; font-size: 18px; line-height: 1.6; color: var(--espresso)')}>{t.lead}</p>
        </div>
        {videos && <AccesosVideos v={videos} c={c} locale={locale} />}
        <div style={s('display: flex; flex-wrap: wrap; gap: 20px; align-items: stretch')}>
          <div className="glass-light glow-border lift tj rv-up" style={s('flex: 1 1 460px; min-width: 0; border-radius: 32px; padding: 36px')}>
            <div style={s('display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap')}><Eb c="var(--burdeos)" big>{t.creador}</Eb><span className="cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 26px')}>{usd(precios.creador)}</span></div>
            <Lista items={t.creadorItems} mas={mas} tono="claro" li={x => (
              <li key={x.h} style={item('var(--borde-claro)')}><CheckDot size={26} bg="var(--burdeos)" color="var(--mantequilla)" icon={13} /><span style={s('display: flex; flex-direction: column; gap: 2px')}><strong style={s('font-size: 16px; color: var(--espresso)')}>{x.h}</strong><span style={s('font-size: 14px; line-height: 1.5; color: var(--cacao)')}>{x.p}</span></span></li>
            )} />
          </div>
          <div className="lift tj rv-up" style={s('--i: 1; flex: 1 1 460px; min-width: 0; position: relative; overflow: hidden; border-radius: 32px; padding: 36px; background: linear-gradient(165deg,var(--p-vivo, #7A1418) 0%,var(--burdeos) 50%,var(--p-hondo, #330A0C) 100%); box-shadow: 0 0 0 2px var(--mantequilla), 0 30px 60px rgba(var(--p-vino-rgb, 77,14,18),.3)')}>
            <Blob at="right: -140px; top: -160px" size={480} c="rgba(var(--p-vivo-rgb, 122,20,24),.92)" d={16} />
            <div style={s('position: relative')}>
              <div style={s('display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap')}><Eb c="var(--celeste)" big>{t.estratega}</Eb><span className="cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 26px; color: var(--crema)')}>{usd(estratega)}</span></div>
              <Lista items={t.estrategaItems} mas={mas} tono="oscuro" li={x => (
                <li key={x.h} style={item('rgba(var(--p-mant-rgb, 245,239,198),.15)')}><CheckDot size={26} bg="var(--mantequilla)" color="var(--burdeos)" icon={13} /><span style={s('display: flex; flex-direction: column; gap: 2px')}><strong style={s('font-size: 16px; color: var(--crema)')}>{x.h}</strong><span style={s('font-size: 14px; line-height: 1.5; color: var(--crema)')}>{x.p}</span></span></li>
              )} />
            </div>
          </div>
        </div>
        <div className="glass-light remate rv-up" style={s('align-self: center; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; padding: 30px 40px; border-radius: 32px; max-width: 820px')}>
          <span style={s('font-family: var(--font-serif); font-size: clamp(32px, 3.6vw, 48px); line-height: 1.05')}>{rico(t.remate, { em: s('font-style: italic; color: var(--burdeos)') })}</span>
          <span style={s('font-size: 16px; line-height: 1.6; color: var(--cacao)')}>{t.remateP}</span>
        </div>
      </div>
    </section>
  )
}

/** Los primeros 4 ítems a la vista y el resto en un `<details>` («Ver todo lo que incluye» / «Ver menos»): así la lista
 *  completa no son 3.300 px antes de los planes en el celular. Se abre con altura animada (grid-template-rows en
 *  venta-v2.css). El texto de todos los ítems sigue en la página (lectores de pantalla y buscadores). */
function Lista<T>({ items, li, mas, tono }: { items: T[]; li: (x: T) => ReactNode; mas: { ver: string; menos: string }; tono: 'claro' | 'oscuro' }) {
  const UL = s('margin: 12px 0 0; padding: 0; list-style: none')
  if (items.length <= 5) return <ul style={UL}>{items.map(li)}</ul>
  return (
    <>
      <ul style={UL}>{items.slice(0, 4).map(li)}</ul>
      <details className={`mas ${tono}`}>
        <summary><span className="mas-ver">{mas.ver}</span><span className="mas-menos">{mas.menos}</span><span aria-hidden="true" className="mas-ico">+</span></summary>
        <div className="abre"><div><ul style={s('margin: 0; padding: 0; list-style: none')}>{items.slice(4).map(li)}</ul></div></div>
      </details>
    </>
  )
}

/* ── 11 · Elige tu acceso (planes) ───────────────────────────────────────────────────────────────────────────────── */

/** Las 4 miniaturas de la tira «Todo esto se hizo con el método»: las portadas de los videos reales. */
const MINIATURAS = [['linear-gradient(160deg,var(--p-esp-l, #5A3A31),var(--espresso-2))', 'v1'], ['linear-gradient(160deg,var(--p-vivo, #7A1418),var(--p-hondo, #3A0A0D))', 'v2'], ['linear-gradient(160deg,var(--celeste),var(--p-cel-d, #6F86A2))', 'v3'], ['linear-gradient(160deg,var(--cacao),var(--espresso))', 'v4']]
/** Íconos de las garantías: pago único, de por vida, actualizaciones. */
const GARANTIAS = [
  <svg key="p" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3" /><path d="M2.5 10h19M7 15h3" /></svg>,
  <svg key="v" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12c-2-2.7-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.3 5.5-4zm0 0c2 2.7 3.6 4 5.5 4a4 4 0 0 0 0-8c-1.9 0-3.5 1.3-5.5 4z" /></svg>,
  <svg key="a" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" /></svg>,
]
const LI_PLAN = s('display: flex; gap: 12px; align-items: flex-start; font-size: 15px; line-height: 1.5')

/** `externos` (página de un Estratega): los checkouts abren en otra pestaña y sin seguir el link (`nofollow`), como en la
 *  plantilla anterior. La portada los deja como siempre. */
export function Accesos({ c, precios, links, externos }: { c: CopyV2; precios: Precios; links: { a: string; b: string }; externos?: boolean }) {
  const t = c.accesos
  const fuera = externos ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {}
  const estratega = precios.promo ? precios.lanzamiento : precios.normal
  // Con la promo, la caja dice que el descuento es solo para los primeros 1.000; sin promo, lo que deja la reventa.
  const soloE = precios.promo ? fill(t.soloPromo, { ahorro: usd(precios.normal - precios.lanzamiento) }) : t.solo
  // «Ver detalle» de cada plan: la lista completa de «Todo lo que te llevas», lo que trae la compra y el mismo botón.
  const textos = { ver: c.extra.verDetalle, cerrar: c.extra.cerrar, incluye: c.extra.incluye, compra: c.extra.compra }
  // En el modal del Estratega, «Academia Acceso Creador completa» va solo con su título: su frase («Todo lo de la
  // izquierda…») remite a la columna de Creador de «Todo lo que te llevas», que en el modal no está al lado.
  const creadorH = c.todo.creadorItems[0]?.h
  const incluyeE = c.todo.estrategaItems.map(x => (x.h === creadorH ? { h: x.h, p: '' } : x))
  const detE: DetallePlan = {
    plan: 'e', nombre: t.estratega, precio: usd(estratega), unico: t.unico, lead: soloE, incluye: incluyeE, garantias: t.garantias, nota: t.estrategaNota, textos,
    promo: precios.promo ? { antes: usd(precios.normal), ahorro: fill(t.ahorro, { ahorro: usd(precios.normal - precios.lanzamiento) }), despues: fill(t.despues, { normal: usd(precios.normal) }) } : undefined,
    cta: links.b ? { href: links.b, l: 'b', texto: t.estrategaCta, fuera: !!externos } : undefined,
  }
  const detC: DetallePlan = {
    plan: 'c', nombre: t.creador, precio: usd(precios.creador), unico: t.unico, lead: t.creadorLead, incluye: c.todo.creadorItems, garantias: t.garantias, nota: t.creadorNota, textos,
    cta: links.a ? { href: links.a, l: 'a', texto: t.creadorCta, fuera: !!externos } : undefined,
  }
  return (
    <section id="accesos" className="dark" style={s(`position: relative; overflow: hidden; background: ${ESPRESSO}; color: var(--crema)`)}>
      <Blob at="left: -260px; bottom: -340px" size={900} c="rgba(var(--p-vivo-rgb, 122,20,24),.55)" d={16} />
      <Blob at="right: -200px; top: -260px" size={800} c="rgba(var(--p-cel-rgb, 165,188,214),.08)" d={20} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 44px')}>
        <H2 text={t.h2} size="clamp(48px, 5.6vw, 84px)" em="var(--celeste)" center />
        <a href="#formatos" className="glass lift rv-up tira" style={s('align-self: center; display: flex; gap: 18px; align-items: center; padding: 14px 24px 14px 14px; border-radius: 26px; text-decoration: none; color: var(--ti-tx, var(--crema))')}>
          <div style={s('display: flex; gap: 8px')}>
            {MINIATURAS.map(([bg, v]) => (
              <div key={v} style={s(`position: relative; overflow: hidden; width: 60px; aspect-ratio: 9 / 16; border-radius: 12px; background: ${bg}; box-shadow: 0 8px 18px rgba(0,0,0,.35); display: flex; align-items: center; justify-content: center`)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- portada chica de un video real; next/image no aporta nada aquí */}
                <img src={`/plantillas/v/${v}.jpg`} alt="" loading="lazy" decoding="async" style={s('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover')} />
                <span style={s('position: relative; display: flex')}><Play size={14} /></span>
              </div>
            ))}
          </div>
          <span style={s('display: flex; flex-direction: column; gap: 4px; font-size: 15px')}><strong>{t.tira}</strong><span style={{ color: 'var(--ti-p, var(--texto-oscuro-3))' }}>{t.tiraP}</span></span>
        </a>
        <div style={s('position: relative; display: flex; flex-wrap: wrap; gap: 22px; align-items: stretch')}>
          <Orb at="bottom: -92px; left: -92px" size={120} k="celeste" delay="0.0s" />
          <Orb at="bottom: -122px; right: -122px" size={150} k="mantequilla" delay="1.3s" />
          <div className="lift tj rv-up plan-e" data-plan="e" style={s('flex: 1 1 420px; min-width: 0; position: relative; overflow: hidden; border-radius: 34px; padding: 40px; display: flex; flex-direction: column; gap: 20px; background: linear-gradient(165deg,var(--p-vivo, #7A1418) 0%,var(--burdeos) 45%,var(--p-hondo, #330A0C) 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 0 0 2px var(--mantequilla), 0 0 80px rgba(var(--p-mant-rgb, 245,239,198),.18), 0 40px 80px rgba(0,0,0,.55); transform: scale(1.02)')}>
            <Blob at="right: -140px; top: -160px" size={440} c="rgba(var(--p-mant-rgb, 245,239,198),.16)" d={16} />
            <div style={s('position: relative; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap')}>
              <Eb c="var(--pe-acc, var(--mantequilla))" big>{t.estratega}</Eb>
              <span className="jewel" style={s('font-size: 13px; font-weight: 700; padding: 8px 14px; border-radius: 999px')}>{t.sello}</span>
            </div>
            <div style={s('position: relative; display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap')}>
              <span className="goldtext num precio-e cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 60px; line-height: 1')}>{usd(estratega)}</span>
              <span style={s('font-size: 15px; color: var(--pe-tx, var(--crema))')}>{t.unico}</span>
              {precios.promo && <>
                <span style={s('font-size: 18px; color: var(--pe-tx2, var(--texto-oscuro-2)); text-decoration: line-through')}>{usd(precios.normal)}</span>
                <span className="glass pe-chip" style={s('font-size: 13px; font-weight: 700; padding: 6px 12px; border-radius: 999px')}>{fill(t.ahorro, { ahorro: usd(precios.normal - precios.lanzamiento) })}</span>
              </>}
            </div>
            <div className="glass pe-caja" style={s('position: relative; border-radius: 18px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px')}>
              <span style={s('font-size: 15px; font-weight: 700; color: var(--pe-acc, var(--mantequilla))')}>{soloE}</span>
              {precios.promo && <span style={s('font-size: 13px; color: var(--pe-tx, var(--crema))')}>{fill(t.despues, { normal: usd(precios.normal) })}</span>}
            </div>
            <ul style={s('position: relative; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px; color: var(--pe-tx, var(--crema))')}>
              {t.estrategaItems.map(x => <li key={x} style={LI_PLAN}><CheckDot size={22} bg="var(--pe-dot, var(--mantequilla))" color="var(--pe-dot-fg, var(--burdeos))" icon={11} /><span>{rico(x)}</span></li>)}
            </ul>
            <span style={s('position: relative; margin-top: auto; font-size: 14px; color: var(--pe-acc, var(--mantequilla))')}>{t.estrategaNota}</span>
            <PlanDetalle d={detE} color="var(--pe-acc, var(--mantequilla))" />
            {links.b && <a href={links.b} data-l="b" {...fuera} className="jewel" style={s('position: relative; text-align: center; text-decoration: none; font-weight: 800; font-size: 17px; padding: 20px 24px; border-radius: 999px')}>{t.estrategaCta}</a>}
          </div>
          <div className="glass lift tj rv-up plan-c" data-plan="c" style={s('--i: 1; flex: 1 1 380px; min-width: 0; border-radius: 34px; padding: 40px; display: flex; flex-direction: column; gap: 20px')}>
            <Eb c="var(--pc-acc, var(--celeste))" big>{t.creador}</Eb>
            <div className="precio-c" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 54px; line-height: 1')}>{usd(precios.creador)} <span style={s('font-family: var(--font-texto); font-weight: 400; letter-spacing: 0; font-size: 15px; color: var(--pc-tx, var(--texto-oscuro-3))')}>{t.unico}</span></div>
            <p style={s('margin: 0; font-size: 17px; line-height: 1.5; color: var(--pc-tx, var(--crema))')}>{t.creadorLead}</p>
            <ul style={s('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px; color: var(--pc-tx, var(--crema))')}>
              {t.creadorItems.map(x => <li key={x} style={LI_PLAN}><CheckDot size={22} bg="var(--pc-dot, var(--celeste))" color="var(--pc-dot-fg, var(--espresso))" icon={11} /><span>{x}</span></li>)}
            </ul>
            <span style={s('margin-top: auto; font-size: 14px; color: var(--pc-acc, var(--celeste))')}>{t.creadorNota}</span>
            <PlanDetalle d={detC} color="var(--pc-acc, var(--celeste))" />
            {links.a && <a href={links.a} data-l="a" {...fuera} className="glass" style={s('text-align: center; color: var(--crema); text-decoration: none; font-weight: 700; font-size: 16px; padding: 18px 24px; border-radius: 999px')}>{t.creadorCta}</a>}
          </div>
        </div>
        <ul className="garantias" style={s('align-self: center; margin: 0; padding: 0; list-style: none; display: flex; gap: 14px 28px; flex-wrap: wrap; justify-content: center; font-size: 14px; color: var(--crema)')}>
          {t.garantias.map((x, i) => <li key={x} data-reveal="" data-reveal-delay={i} style={s('display: inline-flex; align-items: center; gap: 10px')}><span className="g-ico">{GARANTIAS[i % GARANTIAS.length]}</span>{x}</li>)}
        </ul>
      </div>
    </section>
  )
}

/* ── 12 · Preguntas frecuentes ───────────────────────────────────────────────────────────────────────────────────── */

export function Preguntas({ c }: { c: CopyV2 }) {
  const t = c.faq
  return (
    <section id="preguntas" className="claro" style={s(`position: relative; overflow: hidden; background: ${CLARO}`)}>
      <Blob at="left: -220px; top: -160px" size={680} c="var(--v2-blob, rgba(var(--p-cel-rgb, 165,188,214),.35))" d={20} />
      <Blob at="right: -220px; bottom: -200px" size={680} c="rgba(var(--p-vivo-rgb, 122,20,24),.10)" d={16} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 900px; margin: 0 auto; padding: 110px 28px; display: flex; flex-direction: column; gap: 32px')}>
        <H2 text={t.h2} size="clamp(42px, 4.6vw, 62px)" em="var(--burdeos)" center />
        <div className="lista-faq" style={s('display: flex; flex-direction: column; gap: 10px')}>
          {t.items.map((x, i) => (
            <details key={x.q} className="faq glass-light glow-border rv-up" style={s(`--i: ${i}; border-radius: 20px; padding: 0 24px`)}>
              <summary style={s('cursor: pointer; font-size: 17px; font-weight: 600; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 48px; padding: 14px 0')}>{x.q}<span aria-hidden="true" className="faq-mas" style={s('flex-shrink: 0; color: var(--burdeos); font-family: var(--font-serif); font-size: 30px; line-height: 1')}>+</span></summary>
              <div className="abre"><div><p style={s('margin: 0; padding: 0 0 20px; font-size: 16px; line-height: 1.6; color: var(--espresso)')}>{x.a}</p></div></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── 13 · Cierre ─────────────────────────────────────────────────────────────────────────────────────────────────── */

export function Cierre({ c }: { c: CopyV2 }) {
  return (
    <section className="dark cierre" style={s(`position: relative; overflow: hidden; background: ${VINO}; color: var(--ci-tx, var(--crema))`)}>
      <Blob at="left: 50%; top: -360px; margin-left: -450px" size={900} c="rgba(var(--p-mant-rgb, 245,239,198),.10)" d={18} />
      <Blob at="left: -200px; bottom: -300px" size={700} c="rgba(var(--p-vivo-rgb, 122,20,24),.95)" d={16} />
      <Wall />
      <div className="sec-pad rv-zoom" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 140px 28px; display: flex; flex-direction: column; gap: 30px; align-items: center; text-align: center')}>
        <H2 text={c.cierre.h2} size="clamp(50px, 6.4vw, 96px)" em="var(--ci-em, var(--mantequilla))" center />
        <p className="lead" style={s('margin: 0; font-size: 19px; line-height: 1.6; color: var(--ci-tx, var(--crema))')}>{c.cierre.p}</p>
        <a href="#accesos" className="jewel" style={s('text-decoration: none; font-weight: 800; font-size: 18px; padding: 21px 40px; border-radius: 999px')}>{c.ingresar}</a>
      </div>
    </section>
  )
}

/* ── 14 · Pie de página ──────────────────────────────────────────────────────────────────────────────────────────── */

/** Lo del diseño (logo, ES · EN · PT y ©) más lo que la portada ya tenía: Privacidad y Términos (PDF del idioma de la
 *  página) y «Preferencias de cookies» (lo abre el aviso de cookies por `data-consent-open`). Sin contacto ni soporte.
 *  En la página de un Estratega, además: `nombre` (su marca «Estratega {nombre}» en el lugar del logo, con `metodo`
 *  debajo: «Con la metodología de Estrategas IA»), `reporte` (el lugar donde ReportePie monta «Reportar esta página», en
 *  la fila de los links) y `nota` (el aviso de página sin botones, antes del ©). */
export function Pie({ c, legal, prefs, locale = 'es', nombre, metodo, reporte, nota }: { c: CopyV2; legal: { priv: string; terms: string }; prefs: string; locale?: Locale; nombre?: string; metodo?: string; reporte?: boolean; nota?: string }) {
  const P = s('margin: 0')
  return (
    <footer style={s('background: var(--espresso); color: var(--texto-oscuro-3)')}>
      <div style={s('max-width: 1240px; margin: 0 auto; padding: 36px 28px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 14px')}>
        {nombre === undefined ? <Logo /> : (
          <div className="pie-marca">
            <Logo nombre={nombre} />
            {metodo && <p className="pie-metodo" style={P}>{metodo}</p>}
          </div>
        )}
        <p style={P}>{c.pie.idiomas}</p>
        {/* En el celular el selector de idioma va acá, en su lugar (el flotante tapaba contenido). */}
        <div className="pie-lang"><LangSwitch locale={locale} inline /></div>
        <div className="pie-lg">
          <a href={legal.priv} target="_blank" rel="noopener noreferrer">{c.pie.priv}</a>
          <a href={legal.terms} target="_blank" rel="noopener noreferrer">{c.pie.terms}</a>
          <button type="button" {...{ [CONSENT_OPEN_ATTR]: '' }}>{prefs}</button>
          {reporte && <span className="pie-rp" {...{ [REPORT_SLOT_ATTR]: '' }} />}
        </div>
        {nota && <p className="pie-nota" style={P}>{nota}</p>}
        <p style={P}>{fill(c.pie.copy, { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  )
}

/* ── Barra fija de compra (solo celular) ─────────────────────────────────────────────────────────────────────────── */

export function BarraCompra({ c, precios }: { c: CopyV2; precios: Precios }) {
  return (
    <div className="m-cta glass" data-lsw-evitar="" inert style={s('background: radial-gradient(120% 90% at 0% 0%,rgba(255,255,255,.2),rgba(255,255,255,0) 55%),linear-gradient(rgba(var(--p-vino-rgb, 77,14,18),.94),rgba(var(--p-vino-rgb, 77,14,18),.94)); box-shadow: 0 0 0 1px rgba(var(--p-mant-rgb, 245,239,198),.28), 0 14px 34px rgba(var(--p-sombra-rgb, 30,5,8),.45)')}>
      <span style={s('display: flex; flex-direction: column; color: var(--crema); line-height: 1.2')}><strong style={s('font-size: 15px')}>{fill(c.mcta.desde, { creador: usd(precios.creador) })}</strong><span style={s('font-size: 13px; color: var(--crema)')}>{c.mcta.sub}</span></span>
      <a href="#accesos" className="jewel" style={s('text-decoration: none; font-weight: 800; font-size: 14px; padding: 13px 20px; border-radius: 999px; white-space: nowrap')}>{c.ingresar}</a>
    </div>
  )
}

