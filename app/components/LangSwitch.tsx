'use client'
import { useEffect, useRef, useState } from 'react'
import type { Locale } from '@/app/lib/content-shared'
import { reloadPage, writeLocaleCookie } from '@/app/lib/locale'
import { ui } from '@/app/lib/ui-i18n'
import { liftToClear, type Box } from '@/app/lib/lsw-lift'

// Selector de idioma de las páginas públicas (portada, /e/ y /c/) y del login (`inline`, en su encabezado). Es el idioma de
// quien visita (cookie `locale`), nunca el del dueño de la página. Elegir el que ya está activo no recarga.
// Flotante (portada, /e/, /c/): una ficha tipo sticker abajo a la izquierda con el idioma actual (las mismas fichas del popup
// de idioma: ES Mantequilla, EN Celeste, PT Burdeos). Al tocarla, las otras dos salen en abanico hacia arriba; tocar
// afuera, Escape o la ficha actual las guarda. Con el teclado, el foco en cualquiera abre el abanico.
// - Cuando el pie de la página aparece, la ficha se esconde hacia abajo (no tapa el pie) y vuelve al subir.
// - Si choca con el aviso de cookies o con una barra fija marcada (`data-lsw-evitar`), sube lo justo (--lsw-lift, con
//   transform). El aviso queda siempre por encima (z-index 90 > 70).
// En línea (`inline`): la pastilla de tres códigos de siempre, en su lugar.
const CODES: Locale[] = ['es', 'en', 'pt']

/** El aviso de cookies (ConsentBanner) y las barras fijas que pidan no quedar debajo (`data-lsw-evitar`: la barra de
 *  compra del celular en la portada). */
const AVISO = '.ck,[data-lsw-evitar]'

const CSS = `.lsw{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:70;--lsw-ease:cubic-bezier(.23,1,.32,1);width:44px;height:48px;transform:translateY(calc(-1 * var(--lsw-lift,0px)));transition:transform 240ms var(--lsw-ease),translate 320ms var(--lsw-ease),opacity 240ms ease}
.lsw button{all:unset;box-sizing:border-box;position:absolute;left:0;bottom:0;display:grid;place-items:center;width:44px;height:48px;cursor:pointer;border:2px solid var(--espresso);border-radius:12px;box-shadow:3px 3px 0 var(--espresso),0 10px 24px -12px color-mix(in srgb,var(--espresso-profundo) 70%,transparent);font:var(--peso-display) 14px/1 var(--font-display);letter-spacing:.02em;transition:transform 260ms var(--lsw-ease),opacity 200ms ease,box-shadow 160ms var(--lsw-ease)}
.lsw button[lang=es]{background:var(--mantequilla);color:var(--burdeos)}
.lsw button[lang=en]{background:var(--celeste);color:var(--burdeos)}
.lsw button[lang=pt]{background:var(--burdeos);color:var(--mantequilla)}
.lsw button[aria-pressed=true]{z-index:2;transform:rotate(-5deg)}
.lsw button[aria-pressed=false]{opacity:0;pointer-events:none;transform:translateY(0) scale(.8)}
.lsw.open button[aria-pressed=true],.lsw:focus-within button[aria-pressed=true]{transform:rotate(0)}
.lsw.open button[data-i='1'],.lsw:focus-within button[data-i='1']{opacity:1;pointer-events:auto;transform:translateY(-58px) rotate(4deg)}
.lsw.open button[data-i='2'],.lsw:focus-within button[data-i='2']{opacity:1;pointer-events:auto;transform:translateY(-116px) rotate(-3deg);transition-delay:40ms}
@media (hover:hover){.lsw.open button[aria-pressed=false]:hover{box-shadow:5px 5px 0 var(--espresso),0 10px 24px -12px color-mix(in srgb,var(--espresso-profundo) 70%,transparent)}}
.lsw button:active{scale:.94}
.lsw button:focus-visible{outline:3px solid var(--celeste);outline-offset:3px}
.lsw.off{translate:0 calc(100% + 40px);opacity:0;pointer-events:none}
.lsw.off button{pointer-events:none}
@media (max-width:860px){.lsw.up{bottom:calc(92px + env(safe-area-inset-bottom,0px))}}
.lsw.in{position:static;transform:none;width:fit-content;height:auto;display:flex;gap:2px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--espresso) 92%,transparent);border:1px solid var(--borde-oscuro);font:600 12px/1 var(--font-texto);letter-spacing:.08em}
.lsw.in button{all:unset;cursor:pointer;color:var(--texto-oscuro-2);padding:8px 10px;border-radius:999px;min-width:24px;text-align:center}
.lsw.in button:hover{color:var(--crema)}
.lsw.in button[aria-pressed=true]{background:var(--mantequilla);color:var(--burdeos)}
.lsw.in button:focus-visible{outline:2px solid var(--celeste);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.lsw{transition:none}.lsw button{transition:none}}`

const caja = (r: DOMRect): Box => ({ top: r.top, bottom: r.bottom, left: r.left, right: r.right })

/** Sube la ficha lo justo para no tapar el aviso de cookies ni una barra fija; con el pie a la vista, avisa (`setOff`) para
 *  esconderla. */
function useSinTapar(ref: React.RefObject<HTMLDivElement | null>, off: boolean, setPie: (v: boolean) => void) {
  useEffect(() => {
    const pill = ref.current
    if (off || !pill || typeof IntersectionObserver === 'undefined') return
    const pies = [...document.querySelectorAll('footer')]
    const aLaVista = new Set<Element>()
    let raf = 0
    let tarde = 0
    let lift = 0

    const ubicar = () => {
      raf = 0
      const r = pill.getBoundingClientRect()
      const t = getComputedStyle(pill).transform
      const dy = t && t !== 'none' ? new DOMMatrixReadOnly(t).m42 : 0 // lo que está subida ahora (aun a mitad de transición)
      const base = { top: r.top - dy, bottom: r.bottom - dy, left: r.left, right: r.right }
      const obstaculos: Box[] = []
      for (const el of document.querySelectorAll(AVISO)) {
        const r = el.getBoundingClientRect()
        if (r.width && r.height) obstaculos.push(caja(r)) // una barra oculta (display:none) mide 0: no estorba
      }
      const next = liftToClear(base, obstaculos)
      if (next === lift) return
      lift = next
      if (next) pill.style.setProperty('--lsw-lift', `${next}px`)
      else pill.style.removeProperty('--lsw-lift')
    }
    const pedir = () => { if (!raf) raf = requestAnimationFrame(ubicar) }
    // El aviso entra con una animación corta: se vuelve a medir cuando terminó.
    const pedirDeNuevo = () => { pedir(); clearTimeout(tarde); tarde = window.setTimeout(pedir, 300) }

    const io = new IntersectionObserver(es => {
      for (const e of es) {
        if (e.isIntersecting) aLaVista.add(e.target)
        else aLaVista.delete(e.target)
      }
      setPie(aLaVista.size > 0)
    })
    // El aviso publica su alto en <html> (style) al abrirse, al cambiar de tamaño y al cerrarse.
    const mo = new MutationObserver(pedirDeNuevo)
    for (const pie of pies) io.observe(pie)
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
    window.addEventListener('resize', pedir)
    pedirDeNuevo()
    return () => {
      io.disconnect(); mo.disconnect()
      window.removeEventListener('resize', pedir)
      cancelAnimationFrame(raf); clearTimeout(tarde)
    }
  }, [ref, off, setPie])
}

export function LangSwitch({ locale, up = false, inline = false }: {
  locale: Locale
  /** Más arriba en el teléfono (deja libre un botón fijo de abajo). */
  up?: boolean
  /** En su lugar dentro de la página, sin flotar (el login la pone en su pie). */
  inline?: boolean
}) {
  const t = ui(locale)
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [pie, setPie] = useState(false)
  useSinTapar(ref, inline, setPie)
  // Abierto: tocar afuera o Escape lo guarda.
  useEffect(() => {
    if (!open) return
    const fuera = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); (document.activeElement as HTMLElement | null)?.blur() } }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('keydown', esc) }
  }, [open])
  const choose = (code: Locale) => {
    if (code === locale) { if (!inline) setOpen(o => !o); return }
    writeLocaleCookie(code)
    reloadPage()
  }
  // Orden del abanico: el actual abajo y los otros dos arriba, en el orden ES · EN · PT.
  const resto = CODES.filter(c => c !== locale)
  const clase = `lsw${up ? ' up' : ''}${inline ? ' in' : ''}${!inline && open && !pie ? ' open' : ''}${!inline && pie ? ' off' : ''}`
  return (
    <>
      <style>{CSS}</style>
      <div ref={ref} className={clase} role="group" aria-label={t('top.lang')}>
        {CODES.map(code => (
          <button
            key={code} type="button" lang={code} aria-pressed={code === locale}
            aria-expanded={!inline && code === locale ? open : undefined}
            data-i={!inline && code !== locale ? resto.indexOf(code) + 1 : undefined}
            onClick={() => choose(code)}
          >{code.toUpperCase()}</button>
        ))}
      </div>
    </>
  )
}
