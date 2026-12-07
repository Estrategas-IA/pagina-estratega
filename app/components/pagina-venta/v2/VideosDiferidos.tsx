'use client'
import { useEffect } from 'react'

/** Carga diferida de los videos reales de la portada v2: cada `<video data-src>` recibe su `src` recién cuando se acerca
 *  a la pantalla (con `preload="metadata"`), arranca solo (muted, loop, playsinline) y se pausa cuando sale de la vista.
 *  Con «menos movimiento» (prefers-reduced-motion) carga pero no arranca: queda la portada del video.
 *  Los clips de Mux del showcase (`data-hls`, lista .m3u8 pública) se reproducen igual: Safari los entiende solo y en el
 *  resto los carga hls.js (se pide una sola vez y solo si hay alguno en pantalla). Si hls.js no puede, queda la portada. */
type HlsMod = typeof import('hls.js')
let hlsMod: Promise<HlsMod> | null = null
const loadHls = () => (hlsMod ??= import('hls.js').catch(e => { hlsMod = null; throw e }))

export function VideosDiferidos() {
  useEffect(() => {
    const videos = [...document.querySelectorAll<HTMLVideoElement>('.v2 video[data-src]')]
    if (!videos.length) return
    const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const visibles = new Set<HTMLVideoElement>()
    const hlsDe = new Map<HTMLVideoElement, { destroy(): void }>()
    const arrancar = (v: HTMLVideoElement) => { if (!quieto && visibles.has(v)) v.play().catch(() => {}) }
    const cargar = (v: HTMLVideoElement) => {
      if (v.getAttribute('src') || v.dataset.cargado) return
      v.dataset.cargado = '1'
      v.muted = true // el atributo `muted` no sale en el HTML de React: sin esto el navegador no lo deja arrancar solo
      if (quieto) { v.autoplay = false; v.removeAttribute('autoplay') }
      const src = v.dataset.src ?? ''
      if (v.dataset.hls && !v.canPlayType('application/vnd.apple.mpegurl')) {
        void loadHls().then(({ default: Hls }) => {
          if (!Hls.isSupported()) return
          const h = new Hls({ capLevelToPlayerSize: true, maxBufferLength: 12 })
          hlsDe.set(v, h)
          h.on(Hls.Events.MANIFEST_PARSED, () => arrancar(v))
          h.loadSource(src)
          h.attachMedia(v)
        }).catch(() => {})
        return
      }
      v.src = src
    }
    if (typeof IntersectionObserver === 'undefined') { videos.forEach(v => { visibles.add(v); cargar(v) }); return }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement
        if (e.isIntersecting) {
          visibles.add(v)
          cargar(v)
          arrancar(v)
        } else {
          visibles.delete(v)
          if (!v.paused) v.pause()
        }
      }
    }, { rootMargin: '200px 200px' })
    videos.forEach(v => io.observe(v))
    return () => { io.disconnect(); hlsDe.forEach(h => h.destroy()) }
  }, [])
  return null
}
