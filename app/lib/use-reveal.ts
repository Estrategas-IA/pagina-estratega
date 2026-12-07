import { useEffect } from 'react'

// Entradas al hacer scroll con un solo IntersectionObserver para toda la página (lo comparten todos los que llaman a
// useReveal). Al entrar, el elemento recibe `.is-in` una sola vez y se deja de mirar. El CSS hace la transición (solo
// opacity y translate/scale): venta-v2.css en la página de venta.
// - El contenido se pinta visible en el servidor. El estado oculto solo existe con `html.js`, que se pone acá: sin JS,
//   en buscadores o con «menos movimiento» todo se ve completo y quieto.
// - Lo que ya está a la vista al cargar (el inicio, el LCP) entra sin esperar y sin transición pendiente.
// - `data-reveal-delay="n"` escalona tarjetas: pasa a `--i` (el CSS espera 70 ms × n, hasta 6).

export const REVEAL_OPTS: IntersectionObserverInit = { threshold: 0.15, rootMargin: '0px 0px -10% 0px' }

/** «Menos movimiento» del sistema (en el servidor, falso: ahí no corre nada de esto). */
export const quieto = () => typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

let io: IntersectionObserver | null = null
let usos = 0

function entrar(el: HTMLElement) {
  // will-change solo mientras dura la transición
  el.style.willChange = 'opacity, translate, scale'
  el.addEventListener('transitionend', () => { el.style.willChange = '' }, { once: true })
  el.classList.add('is-in')
  io?.unobserve(el)
}

function observador(): IntersectionObserver {
  io ??= new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) entrar(e.target as HTMLElement)
  }, REVEAL_OPTS)
  return io
}

/** Empieza a mirar lo que coincide con `selector` y devuelve con qué dejar de mirarlo. Sin IntersectionObserver o con
 *  «menos movimiento» no hace nada (y no pone `html.js`, así nada queda oculto). */
export function revelar(selector: string): () => void {
  if (quieto() || typeof IntersectionObserver === 'undefined') return () => {}
  const root = document.documentElement
  const alto = window.innerHeight
  const obs = observador()
  const mios: HTMLElement[] = []
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    const d = el.dataset.revealDelay
    if (d && /^\d+$/.test(d)) el.style.setProperty('--i', d)
    if (el.classList.contains('is-in')) continue
    const r = el.getBoundingClientRect()
    if (r.top < alto && r.bottom > 0) el.classList.add('is-in')
    else { obs.observe(el); mios.push(el) }
  }
  root.classList.add('js')
  usos++
  return () => {
    for (const el of mios) io?.unobserve(el)
    if (--usos > 0) return
    io?.disconnect(); io = null
    root.classList.remove('js')
  }
}

/** Hook de cliente: revela al bajar todo lo que coincide con `selector` (por ejemplo `[data-reveal]`). */
export function useReveal(selector: string) {
  useEffect(() => revelar(selector), [selector])
}
