'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import type MuxPlayerElement from '@mux/mux-player'
import type { Locale } from '@/app/lib/content-shared'
import type { MedioVideo } from '@/app/lib/venta-medios-shared'
import { applyDefaultTrack } from '@/app/lib/lesson-player'
import { MARCA } from '@/app/lib/marca'
import { Play, s } from './ui'

// Reproductor de los videos que explican la página (hero y accesos). Horizontal (llena su pantalla 16:9), SIN autoplay: se ve la
// portada (el fotograma de Mux o el .jpg de la demostración) con el botón de Play, y recién al tocarlo se carga el
// reproductor (Mux Player solo en el cliente). El video de Mux es de política pública: el playbackId basta, sin tokens.
// Subtítulos: la pista del idioma de la página (defaultTrackFor, ya resuelta en el servidor); sin pista, apagados.
// Mientras el video de Mux no esté listo, la demostración de public/plantillas/v/ con el reproductor del navegador.

const MuxPlayer = dynamic(() => import('@mux/mux-player-react'), { ssr: false, loading: () => null })

const TX: Record<Locale, { play: string }> = {
  es: { play: 'Reproducir el video: {x}' },
  en: { play: 'Play the video: {x}' },
  pt: { play: 'Reproduzir o vídeo: {x}' },
}

/** 72 → «1:12». */
export const duracion = (sec: number): string => {
  const n = Math.max(0, Math.round(sec))
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
}

const LLENA = s('position: absolute; inset: 0; width: 100%; height: 100%')

export function VideoVenta({ medio, titulo, locale }: { medio: MedioVideo; titulo: string; locale: Locale }) {
  const [on, setOn] = useState(false)
  const ref = useRef<MuxPlayerElement | null>(null)
  const mux = medio.kind === 'mux' ? medio : null

  const pick = useCallback(() => {
    const el = ref.current
    if (!el?.textTracks || !mux) return
    applyDefaultTrack(el.textTracks, mux.tracks, mux.defaultTrack)
  }, [mux])
  useEffect(() => {
    const list = ref.current?.textTracks
    if (!on || !list) return
    list.addEventListener('addtrack', pick)
    return () => list.removeEventListener('addtrack', pick)
  }, [on, pick])

  if (medio.kind === 'pronto') {
    // eslint-disable-next-line @next/next/no-img-element -- portada decorativa mientras no hay video
    return <img src={medio.poster} alt="" loading="lazy" decoding="async" style={s('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover')} />
  }

  if (!on) {
    return (
      <button type="button" className="vv-cara" onClick={() => setOn(true)} aria-label={TX[locale].play.replace('{x}', titulo)} style={s('position: absolute; inset: 0; width: 100%; height: 100%; padding: 0; border: 0; background: none; cursor: pointer; border-radius: inherit; overflow: hidden; display: flex; align-items: center; justify-content: center')}>
        {/* eslint-disable-next-line @next/next/no-img-element -- portada del video (fotograma de Mux o .jpg de la demostración) */}
        <img src={medio.poster} alt="" loading="lazy" decoding="async" style={s('position: absolute; inset: -24px; width: calc(100% + 48px); height: calc(100% + 48px); object-fit: cover; filter: blur(18px) saturate(.9); opacity: .55')} />
        {/* La portada entera (sin recortar): un clip vertical de demostración queda al centro con su fondo borroso. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- misma portada, completa */}
        <img src={medio.poster} alt="" loading="lazy" decoding="async" style={s('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain')} />
        <span aria-hidden="true" style={s('position: absolute; inset: 0; background: linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 100%)')} />
        <span className="glass vv-play" aria-hidden="true" style={s('position: relative; width: 68px; height: 68px; border-radius: 50%; display: flex; align-items: center; justify-content: center')}><Play size={28} /></span>
        {mux && mux.durationSec > 0 && (
          <span className="glass" aria-hidden="true" style={s('position: absolute; right: 12px; bottom: 12px; font-size: 12px; font-weight: 700; padding: 6px 10px; border-radius: 999px; color: var(--crema)')}>{duracion(mux.durationSec)}</span>
        )}
      </button>
    )
  }

  if (medio.kind === 'mux') {
    return (
      <MuxPlayer
        ref={ref}
        playbackId={medio.playbackId}
        streamType="on-demand"
        title={titulo}
        poster={medio.poster}
        autoPlay
        accentColor={MARCA.celeste}
        primaryColor="#F1F4FA"
        secondaryColor="#0A0D14"
        defaultHiddenCaptions={!medio.defaultTrack}
        disableCookies
        onLoadedMetadata={pick}
        style={{ ...LLENA, ['--media-object-fit' as string]: 'contain', aspectRatio: 'auto', background: '#000' }}
      />
    )
  }
  return <video src={medio.src} poster={medio.poster} controls autoPlay playsInline preload="none" aria-label={titulo} style={{ ...LLENA, objectFit: 'contain', background: '#000' }} />
}
