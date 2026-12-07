'use client'
import { useEffect, useState } from 'react'
import { quieto, useReveal } from '@/app/lib/use-reveal'

// Movimiento de la portada v2 con un solo sistema para todos los navegadores (antes dependía de animation-timeline,
// que no existe en iPhone ni en Firefox): IntersectionObserver + clases, y el CSS hace las transiciones (venta-v2.css).
// Sin JS, o con «menos movimiento», todo se ve completo y quieto.

/** Lo que entra al bajar: tarjetas y títulos (`rv-*`, `reveal`, `rv`, `data-reveal`), cifras (`num`), el cierre
 *  (`rv-zoom`) y las líneas que se dibujan (`trazo`). */
export const REVEAL_SEL = '.v2 :is(.rv-up,.rv-left,.rv-right,.reveal,.rv,.rv-zoom,.num,.trazo,[data-reveal])'

/** Agrega `.is-in` una sola vez a cada elemento que entra a la pantalla y deja de mirarlo (useReveal: un solo
 *  IntersectionObserver compartido). El estado oculto solo existe con `html.js`, que pone el hook: sin JS no se oculta
 *  nada. Lo que ya está a la vista al cargar entra sin esperar. */
export function RevealObserver() {
  useReveal(REVEAL_SEL)
  return null
}

/** La barra fija «Desde US$199 · Quiero ingresar» se ve solo si el botón del inicio ya salió por arriba, ninguna zona de
 *  compra (los planes, el cierre, el pie) está a la vista y el aviso de cookies está cerrado. */
export function barraVisible(s: { heroFuera: boolean; zonasVisibles: number; aviso: boolean }) {
  return s.heroFuera && s.zonasVisibles === 0 && !s.aviso
}

/** Muestra u oculta la barra fija (`.m-cta.is-on`) y avisa en `<html data-mcta>` (el selector de idioma se esconde
 *  mientras tanto en el celular). Oculta queda `inert`: ni se toca ni se enfoca. */
export function BarraFija() {
  useEffect(() => {
    const barra = document.querySelector<HTMLElement>('.v2 .m-cta')
    const cta = document.querySelector('.v2 .hero-ctas')
    if (!barra || !cta || typeof IntersectionObserver === 'undefined') return
    const root = document.documentElement
    let heroFuera = false
    const zonas = new Set<Element>()
    const pintar = () => {
      const on = barraVisible({ heroFuera, zonasVisibles: zonas.size, aviso: !!document.querySelector('[data-consent-banner]') })
      barra.classList.toggle('is-on', on)
      barra.inert = !on
      root.toggleAttribute('data-mcta', on)
    }
    const ioHero = new IntersectionObserver(([e]) => { heroFuera = !e.isIntersecting && e.boundingClientRect.top < 0; pintar() })
    const ioZonas = new IntersectionObserver(es => {
      for (const e of es) { if (e.isIntersecting) zonas.add(e.target); else zonas.delete(e.target) }
      pintar()
    })
    ioHero.observe(cta)
    document.querySelectorAll('.v2 #accesos, .v2 .cierre, .v2 > footer').forEach(z => ioZonas.observe(z))
    // El aviso de cookies publica su alto en el style de <html> al abrirse y al cerrarse.
    const mo = new MutationObserver(pintar)
    mo.observe(root, { attributes: true, attributeFilter: ['style'] })
    pintar()
    return () => { ioHero.disconnect(); ioZonas.disconnect(); mo.disconnect(); root.removeAttribute('data-mcta') }
  }, [])
  return null
}

/** La tarjeta del carrusel más cerca del borde izquierdo (con su padding). Al final del recorrido, la última. */
export function tarjetaActiva(lefts: number[], inicio: number, alFinal: boolean) {
  if (!lefts.length) return 0
  if (alFinal) return lefts.length - 1
  let mejor = 0
  lefts.forEach((x, i) => { if (Math.abs(x - inicio) < Math.abs(lefts[mejor] - inicio)) mejor = i })
  return mejor
}

/** Puntos debajo de un carrusel del celular (`.m-scroll#para`): siguen el scroll, la activa es una píldora, y al tocar
 *  uno la tarjeta se desliza a su lugar. La pista «Desliza…» (`[data-hint=para]`) se desvanece después del primer
 *  deslizamiento. `label`: «Ir a la tarjeta {x} de {n}». */
export function Puntos({ para, n, label, tono }: { para: string; n: number; label: string; tono: 'claro' | 'oscuro' }) {
  const [activa, setActiva] = useState(0)
  useEffect(() => {
    const sc = document.getElementById(para)
    if (!sc) return
    let raf = 0, movio = false
    // En la portada (sin paleta de Estratega), en el celular, nadie tiene que deslizar: las tarjetas de texto forman
    // un mazo que se apila al bajar (`.mazo`, Mazo) y los videos avanzan solos con el scroll (`.cinta`, Cinta).
    // Con «menos movimiento» quedan como carrusel normal. Fuera del celular, como siempre.
    const portada = !!sc.closest('.v2:is(:not([class*="paleta-"]),.luz)')
    const movil = portada && !!window.matchMedia?.('(max-width: 767px)').matches
    const modo = movil && !quieto() ? (MAZO.includes(para) ? 'mazo' : CINTA.includes(para) ? 'cinta' : '') : ''
    // El «coverflow» (carrusel normal): la tarjeta activa lleva `.es-act` y el CSS achica y apaga un poco las vecinas (`.m-scroll.cf`).
    if (portada && !modo) sc.classList.add('cf')
    if (modo) {
      sc.classList.add(modo)
      document.querySelectorAll(`[data-hint="${para}"]`).forEach(h => h.classList.add('fuera'))
    }
    const medir = () => {
      raf = 0
      const r = sc.getBoundingClientRect(), pad = parseFloat(getComputedStyle(sc).paddingLeft) || 0
      const cards = tarjetas(sc)
      const i = tarjetaActiva(cards.map(el => el.getBoundingClientRect().left), r.left + pad, sc.scrollLeft >= sc.scrollWidth - sc.clientWidth - 2 && sc.scrollLeft > 0)
      if (portada) cards.forEach((el, k) => el.classList.toggle('es-act', k === i))
      setActiva(i)
    }
    const onScroll = () => {
      if (!movio && sc.scrollLeft > 8) {
        movio = true
        document.querySelectorAll(`[data-hint="${para}"]`).forEach(h => h.classList.add('is-gone'))
      }
      if (!raf) raf = requestAnimationFrame(medir)
    }
    sc.addEventListener('scroll', onScroll, { passive: true })
    if (portada) medir()
    const fin = modo === 'mazo' ? mazo(sc) : modo === 'cinta' ? cinta(sc) : undefined
    // Carrusel normal en el celular de la portada: la primera vez que aparece entero, todas sus tarjetas cuentan
    // como vistas (las de la derecha asoman desde el borde) y, con movimiento y si nadie lo tocó, se corren hacia la
    // izquierda y vuelven: así se entiende que se desliza.
    let io: IntersectionObserver | undefined, t = 0
    if (movil && modo !== 'mazo' && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io?.disconnect()
        tarjetas(sc).forEach(el => el.classList.add('is-in'))
        if (quieto() || modo) return
        t = window.setTimeout(() => {
          if (movio || sc.scrollLeft > 0) return
          tarjetas(sc).slice(0, 3).forEach((el, k) => el.animate(
            [{ translate: '0 0' }, { translate: '-46px 0', offset: 0.42 }, { translate: '0 0' }],
            { duration: 1000, delay: k * 45, easing: 'cubic-bezier(.65,0,.35,1)', composite: 'add' }))
        }, 650)
      }, { threshold: 0.6 })
      io.observe(sc)
    }
    return () => { sc.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); io?.disconnect(); clearTimeout(t); fin?.() }
  }, [para])
  const ir = (i: number) => {
    const sc = document.getElementById(para)
    tarjetas(sc)[i]?.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', inline: 'start', block: 'nearest' })
  }
  return (
    <div className={`puntos ${tono}`} aria-controls={para}>
      {Array.from({ length: n }, (_, i) => (
        <button key={i} type="button" aria-label={label.replace('{x}', String(i + 1)).replace('{n}', String(n))} aria-current={i === activa || undefined} onClick={() => ir(i)}><i /></button>
      ))}
    </div>
  )
}

/** Carruseles de texto que en el celular de la portada son un mazo, y de videos que avanzan solos con el scroll. */
export const MAZO = ['caminos-cards', 'para-ti-cards', 'equipo-cards']
// (Los celulares del inicio ya no están en la portada: su lugar lo ocupa el video de venta horizontal.)
export const CINTA = ['formatos-vids']

/** Cuánto tapa la tarjeta siguiente a la de arriba del mazo: 0 cuando recién entra por debajo (a una tarjeta de
 *  distancia), 1 cuando ya está apilada encima (a `paso` px). */
export function tapada(distancia: number, alto: number, paso: number) {
  if (alto <= paso) return distancia <= paso ? 1 : 0
  return Math.min(1, Math.max(0, (alto - distancia) / (alto - paso)))
}

/** El mazo: cada tarjeta se pega arriba (sticky, venta-v2.css) un poco más abajo que la anterior (`--i`, que ya trae cada tarjeta), la siguiente
 *  sube y la tapa, y la tapada se achica, se inclina apenas y se oscurece. Solo mira el scroll con el mazo a la vista. */
function mazo(sc: HTMLElement) {
  const cards = tarjetas(sc)
  let raf = 0
  const pintar = () => {
    raf = 0
    const rs = cards.map(el => el.getBoundingClientRect())
    cards.forEach((el, k) => {
      const sig = rs[k + 1]
      const p = sig ? tapada(sig.top - rs[k].top, rs[k].height, 14) : 0
      el.style.scale = p ? String(1 - 0.07 * p) : ''
      el.style.rotate = p ? `${(k % 2 ? 1 : -1) * 1.2 * p}deg` : ''
      el.style.filter = p ? `brightness(${1 - 0.22 * p})` : ''
    })
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(pintar) }
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { window.addEventListener('scroll', onScroll, { passive: true }); pintar() }
    else window.removeEventListener('scroll', onScroll)
  })
  io.observe(sc)
  return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
}

/** Cuánto avanzó la cinta: 0 cuando su borde de arriba está a 85 % de la pantalla, 1 cuando llega a 20 %. */
export function avanceCinta(top: number, pantalla: number) {
  return Math.min(1, Math.max(0, (pantalla * 0.85 - top) / (pantalla * 0.65)))
}

/** La cinta: al bajar, el carrusel de videos se corre solo de la primera a la última tarjeta, con un poco de
 *  inercia (se acerca al objetivo un 16 % por cuadro), y la que pasa por el centro se agranda (lupa). Si la persona lo
 *  desliza con el dedo, la cinta lo deja y vuelve a ser un carrusel con coverflow. */
function cinta(sc: HTMLElement) {
  let raf = 0, actual = sc.scrollLeft, libre = false
  const paso = () => {
    raf = 0
    if (libre) return
    const max = sc.scrollWidth - sc.clientWidth
    const meta = avanceCinta(sc.getBoundingClientRect().top, window.innerHeight) * max
    actual += (meta - actual) * 0.16
    if (Math.abs(meta - actual) < 0.5) actual = meta
    sc.scrollLeft = actual
    lupa()
    if (actual !== meta) raf = requestAnimationFrame(paso)
  }
  // Lupa: la tarjeta que pasa por el centro de la pantalla crece y se enciende; las demás, más chicas y apagadas.
  const cards = tarjetas(sc)
  const lupa = () => {
    const mitad = window.innerWidth / 2
    cards.forEach(el => {
      const r = el.getBoundingClientRect()
      const d = Math.min(1, Math.abs(r.left + r.width / 2 - mitad) / r.width)
      el.style.scale = String(1 - 0.12 * d)
      el.style.filter = d > 0.02 ? `opacity(${1 - 0.45 * d}) saturate(${1 - 0.3 * d})` : ''
    })
  }
  const limpiar = () => cards.forEach(el => { el.style.scale = ''; el.style.filter = '' })
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(paso) }
  // Un scroll horizontal que no puso la cinta (el dedo de la persona) la suelta; uno vertical encima de los videos no.
  const propio = () => { if (!libre && Math.abs(sc.scrollLeft - actual) > 4) { libre = true; cancelAnimationFrame(raf); raf = 0; sc.classList.remove('cinta'); sc.classList.add('cf'); limpiar() } }
  sc.addEventListener('scroll', propio, { passive: true })
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !libre) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll() }
    else window.removeEventListener('scroll', onScroll)
  })
  io.observe(sc)
  return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); sc.removeEventListener('scroll', propio); cancelAnimationFrame(raf) }
}

/** Las tarjetas de un carrusel (sin las esferas ni las líneas entre agentes). */
function tarjetas(sc: Element | null): HTMLElement[] {
  return sc ? ([...sc.children] as HTMLElement[]).filter(el => !el.matches('.orb,.flow')) : []
}

/** Cuánto de la ruta ya se recorrió: 0 cuando su borde de arriba está a 60 % de la pantalla, 1 cuando su final llega ahí. */
export function avanceRuta(top: number, alto: number, pantalla: number) {
  if (alto <= 0) return 1
  return Math.min(1, Math.max(0, (pantalla * 0.6 - top) / alto))
}

/** La línea vertical de la ruta de reventa (`.ruta-fill`) se llena al bajar, con transform (scaleY). Solo mira el
 *  scroll mientras la ruta está a la vista. Con «menos movimiento» queda llena. */
export function RutaProgreso() {
  useEffect(() => {
    const ruta = document.querySelector<HTMLElement>('.v2 .ruta')
    const fill = ruta?.querySelector<HTMLElement>('.ruta-fill')
    if (!ruta || !fill) return
    if (quieto() || typeof IntersectionObserver === 'undefined') { fill.style.transform = 'scaleY(1)'; return }
    let raf = 0
    const pintar = () => { raf = 0; const r = ruta.getBoundingClientRect(); fill.style.transform = `scaleY(${avanceRuta(r.top, r.height, window.innerHeight).toFixed(3)})` }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pintar) }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { window.addEventListener('scroll', onScroll, { passive: true }); pintar() }
      else window.removeEventListener('scroll', onScroll)
    })
    io.observe(ruta)
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
  return null
}

/** Al tocar una tarjeta o un botón de la portada en el celular, una onda sale desde el dedo (`span.onda` que se borra
 *  sola al terminar). Usa el color del texto, así se ve sobre tarjetas claras y oscuras. Con «menos movimiento», nada. */
export const TOQUE_SEL = '.v2:is(:not([class*="paleta-"]),.luz) :is(.lift,a.jewel,.faq summary)'
export function Toques() {
  useEffect(() => {
    if (quieto()) return
    const onDown = (ev: PointerEvent) => {
      if (ev.pointerType !== 'touch' || !(ev.target instanceof Element)) return
      const el = ev.target.closest<HTMLElement>(TOQUE_SEL)
      if (!el) return
      const r = el.getBoundingClientRect()
      const onda = document.createElement('span')
      onda.className = 'onda'
      onda.setAttribute('aria-hidden', 'true')
      const i = document.createElement('i')
      const d = Math.hypot(Math.max(ev.clientX - r.left, r.right - ev.clientX), Math.max(ev.clientY - r.top, r.bottom - ev.clientY)) * 2
      i.style.cssText = `left:${ev.clientX - r.left - d / 2}px;top:${ev.clientY - r.top - d / 2}px;width:${d}px;height:${d}px`
      i.addEventListener('animationend', () => onda.remove(), { once: true })
      onda.appendChild(i)
      el.appendChild(onda)
    }
    document.addEventListener('pointerdown', onDown, { passive: true })
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])
  return null
}

/** La línea de progreso de la portada en el celular (`div.progreso`, fija arriba): se llena al bajar con scaleX. La
 *  crea el efecto (no está en el HTML del servidor). Solo sin paleta de Estratega y con movimiento. */
export function Progreso() {
  useEffect(() => {
    const v2 = document.querySelector<HTMLElement>('.v2:is(:not([class*="paleta-"]),.luz)')
    if (!v2 || quieto() || !window.matchMedia?.('(max-width: 767px)').matches) return
    const barra = document.createElement('div')
    barra.className = 'progreso'
    barra.setAttribute('aria-hidden', 'true')
    v2.appendChild(barra)
    let raf = 0
    const pintar = () => {
      raf = 0
      const total = document.documentElement.scrollHeight - window.innerHeight
      barra.style.transform = `scaleX(${total > 0 ? Math.min(1, scrollY / total).toFixed(4) : 0})`
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pintar) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    pintar()
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); barra.remove() }
  }, [])
  return null
}
