// Puro (sin server-only): lo comparten lesson-video.ts, las rutas, el admin, el reproductor y los tests.
// Video de una clase con Mux. Lo que sale de aquí NUNCA lleva assetId, uploadId, jobId ni secretos.
import {
  LOCALES, isLocale, type Locale, type PendingStatus, type TrackKind, type TrackStatus, type VideoStatus,
} from './content-shared'

// ── Lo que hay en Mongo (lectura) ─────────────────────────────────────────────
export interface TrackRow {
  lang: Locale; source: 'mux' | 'file'; fileId?: unknown
  muxTrackId?: string; assetId?: string; jobId?: string
  kind?: TrackKind; name?: string; status?: TrackStatus; hidden?: boolean
}
export interface VideoRow {
  provider?: string; status?: VideoStatus; uploadId?: string; assetId?: string; playbackId?: string
  durationSec?: number; aspectRatio?: string; error?: string; posterTime?: number
  pending?: { uploadId?: string; assetId?: string; status?: PendingStatus; error?: string } | null
  tracks?: TrackRow[]
  defaultTrackByLocale?: Partial<Record<Locale, string>> | null
}

/** Id de una pista hacia afuera: el de Mux; si todavía es una traducción sin pista, `job-…` (solo para mostrar/quitar). */
export const trackKey = (t: TrackRow): string => t.muxTrackId || (t.jobId ? `job-${t.jobId}` : '')

/** 'pt-BR' → 'pt', 'EN' → 'en'. Solo es/en/pt; cualquier otro idioma → null. */
export function langOf(code: unknown): Locale | null {
  if (typeof code !== 'string') return null
  const base = code.trim().toLowerCase().split(/[-_]/)[0]
  return isLocale(base) ? base : null
}

/** Las pistas del asset que se está mirando (las del video nuevo de un reemplazo no cuentan todavía). */
export const tracksOf = (v: VideoRow | null | undefined, assetId = v?.assetId): TrackRow[] =>
  (v?.tracks ?? []).filter(t => Boolean(assetId) && t.assetId === assetId)

export const videoStatus = (v: VideoRow | null | undefined): VideoStatus => {
  if (!v || v.provider !== 'mux') return 'none'
  if (v.status) return v.status
  return v.playbackId ? 'ready' : 'none'
}

// ── Lo que ve el admin ────────────────────────────────────────────────────────
export interface AdminTrackView {
  id: string; lang: Locale; kind: TrackKind; name: string; status: TrackStatus; hidden: boolean
  /** true mientras pertenece al video nuevo de un reemplazo. */
  forPending: boolean
}
export interface AdminVideoView {
  configured: boolean
  status: VideoStatus
  error: string | null
  pending: { status: PendingStatus; error: string | null } | null
  durationSec: number
  posterTime: number | null
  aspectRatio: string | null
  tracks: AdminTrackView[]
  defaults: Partial<Record<Locale, string>>
  /** Se puede pedir la traducción automática (hay una pista de origen lista en el video actual). */
  canTranslate: boolean
  /** Portada diseñada (URL firmada y corta del Blob). null = se usa el fotograma de Mux (posterTime). */
  cover: string | null
}

const kindOf = (t: TrackRow): TrackKind => t.kind ?? (t.source === 'file' ? 'uploaded' : 'generated')

export function toAdminVideo(v: VideoRow | null | undefined, configured: boolean, cover: string | null = null): AdminVideoView {
  const status = videoStatus(v)
  const pendingAsset = v?.pending?.assetId
  const tracks: AdminTrackView[] = (v?.tracks ?? [])
    .filter(t => (t.assetId && (t.assetId === v?.assetId || t.assetId === pendingAsset)) && trackKey(t))
    .map(t => ({
      id: trackKey(t), lang: t.lang, kind: kindOf(t), name: t.name ?? '', status: t.status ?? 'preparing',
      hidden: Boolean(t.hidden), forPending: Boolean(pendingAsset) && t.assetId === pendingAsset,
    }))
  const defaults: Partial<Record<Locale, string>> = {}
  for (const l of LOCALES) { const d = v?.defaultTrackByLocale?.[l]; if (d) defaults[l] = d }
  return {
    configured,
    status,
    error: status === 'errored' ? (v?.error || null) : null,
    pending: v?.pending?.status ? { status: v.pending.status, error: v.pending.status === 'errored' ? (v.pending.error || null) : null } : null,
    durationSec: Math.round(Number(v?.durationSec) || 0),
    posterTime: typeof v?.posterTime === 'number' ? v.posterTime : null,
    aspectRatio: v?.aspectRatio ?? null,
    tracks,
    defaults,
    canTranslate: status === 'ready' && tracksOf(v).some(t => t.status === 'ready' && Boolean(t.muxTrackId)),
    cover,
  }
}

// ── Lo que ve quien estudia (reproducción) ────────────────────────────────────────
export interface PlaybackTrack { id: string; lang: Locale; name: string }
export interface PlaybackView {
  playbackId: string
  tokens: { playback: string; thumbnail: string; storyboard: string }
  /** Epoch en segundos: el primero de los tokens que vence. Antes de eso el reproductor pide otros. */
  expiresAt: number
  tracks: PlaybackTrack[]
  defaultTrack: string | null
  /** Portada diseñada de la clase (URL firmada y corta). null = el reproductor usa el fotograma de Mux. */
  poster: string | null
}

/** Pistas que se ofrecen a quien estudia: del video actual, listas y no ocultas. */
export function visibleTracks(v: VideoRow | null | undefined): PlaybackTrack[] {
  return tracksOf(v)
    .filter(t => t.status === 'ready' && !t.hidden && t.muxTrackId)
    .map(t => ({ id: t.muxTrackId as string, lang: t.lang, name: t.name ?? '' }))
}

/**
 * Pista por defecto para el idioma del panel: la elegida en el admin para ese idioma si sigue visible; si no, la
 * primera visible de ese idioma; si no hay, ninguna (los subtítulos arrancan apagados).
 */
export function defaultTrackFor(v: VideoRow | null | undefined, locale: Locale): string | null {
  const visible = visibleTracks(v)
  const chosen = v?.defaultTrackByLocale?.[locale]
  if (chosen && visible.some(t => t.id === chosen)) return chosen
  return visible.find(t => t.lang === locale)?.id ?? null
}

// ── Validación de lo que manda el admin ───────────────────────────────────────
type Bad = { ok: false; error: string; field?: string }
const bad = (error: string, field?: string): Bad => ({ ok: false, error, field })
 
const CONTROL = /[\u0000-\u001f\u007f]/
export const TRACK_NAME_MAX = 60
export const TRACK_ID_RE = /^(job-)?[A-Za-z0-9_-]{1,120}$/
export const isTrackId = (v: unknown): v is string => typeof v === 'string' && TRACK_ID_RE.test(v)

export function validateUploadBody(raw: Record<string, unknown>): { ok: true; data: { generateSubtitles: boolean } } | Bad {
  for (const k of Object.keys(raw)) if (k !== 'generateSubtitles') return bad('unknown_field', k)
  if (raw.generateSubtitles !== undefined && typeof raw.generateSubtitles !== 'boolean') return bad('invalid_field', 'generateSubtitles')
  return { ok: true, data: { generateSubtitles: raw.generateSubtitles === true } }
}

function validName(v: unknown): string | Bad {
  if (typeof v !== 'string') return bad('invalid_field', 'name')
  const s = v.trim()
  if (!s || s.length > TRACK_NAME_MAX || CONTROL.test(s)) return bad('invalid_field', 'name')
  return s
}

export interface VideoPatch {
  posterTime?: number
  tracks?: Array<{ id: string; hidden?: boolean; name?: string }>
  defaults?: Partial<Record<Locale, string | null>>
}

/** PATCH: miniatura, mostrar/ocultar y nombre de cada pista, y la pista por defecto de cada idioma. */
export function validateVideoPatch(raw: Record<string, unknown>): { ok: true; data: VideoPatch } | Bad {
  for (const k of Object.keys(raw)) if (!['posterTime', 'tracks', 'defaults'].includes(k)) return bad('unknown_field', k)
  const out: VideoPatch = {}
  if (raw.posterTime !== undefined) {
    const p = raw.posterTime
    if (typeof p !== 'number' || !Number.isFinite(p) || p < 0 || p > 86_400) return bad('invalid_field', 'posterTime')
    out.posterTime = Math.round(p * 10) / 10
  }
  if (raw.tracks !== undefined) {
    if (!Array.isArray(raw.tracks) || raw.tracks.length > 20) return bad('invalid_field', 'tracks')
    out.tracks = []
    for (const t of raw.tracks as unknown[]) {
      if (!t || typeof t !== 'object' || Array.isArray(t)) return bad('invalid_field', 'tracks')
      const r = t as Record<string, unknown>
      for (const k of Object.keys(r)) if (!['id', 'hidden', 'name'].includes(k)) return bad('unknown_field', `tracks.${k}`)
      if (!isTrackId(r.id)) return bad('invalid_field', 'tracks.id')
      const item: { id: string; hidden?: boolean; name?: string } = { id: r.id }
      if (r.hidden !== undefined) { if (typeof r.hidden !== 'boolean') return bad('invalid_field', 'tracks.hidden'); item.hidden = r.hidden }
      if (r.name !== undefined) { const n = validName(r.name); if (typeof n !== 'string') return n; item.name = n }
      out.tracks.push(item)
    }
  }
  if (raw.defaults !== undefined) {
    const d = raw.defaults
    if (!d || typeof d !== 'object' || Array.isArray(d)) return bad('invalid_field', 'defaults')
    out.defaults = {}
    for (const [k, v] of Object.entries(d as Record<string, unknown>)) {
      if (!isLocale(k)) return bad('unknown_field', `defaults.${k}`)
      if (v !== null && !isTrackId(v)) return bad('invalid_field', `defaults.${k}`)
      out.defaults[k] = v as string | null
    }
  }
  if (out.posterTime === undefined && !out.tracks && !out.defaults) return bad('empty_patch')
  return { ok: true, data: out }
}

export const VTT_MAX_BYTES = 512 * 1024

export type TrackRequest =
  | { mode: 'vtt'; lang: Locale; vtt: string; name: string | null }
  | { mode: 'translate'; lang: 'en' | 'pt'; from: string | null }
  | { mode: 'generate' }

/**
 * POST de pistas: (a) subir un .vtt a mano en es/en/pt; (b) traducción automática a en/pt con Mux Robots desde una
 * pista lista (por defecto la de español); (c) regenerar los subtítulos automáticos en español.
 */
export function validateTrackBody(raw: Record<string, unknown>): { ok: true; data: TrackRequest } | Bad {
  const mode = raw.mode
  if (mode === 'vtt') {
    for (const k of Object.keys(raw)) if (!['mode', 'lang', 'vtt', 'name'].includes(k)) return bad('unknown_field', k)
    if (!isLocale(raw.lang)) return bad('invalid_field', 'lang')
    if (typeof raw.vtt !== 'string') return bad('invalid_field', 'vtt')
    const vtt = raw.vtt.replace(/^﻿/, '')
    if (new TextEncoder().encode(vtt).length > VTT_MAX_BYTES) return bad('file_too_large', 'vtt')
    if (!/^WEBVTT(?:[ \t][^\n]*)?\r?\n/.test(vtt + '\n') || !/-->/.test(vtt)) return bad('invalid_vtt', 'vtt')
    let name: string | null = null
    if (raw.name !== undefined && raw.name !== null && raw.name !== '') { const n = validName(raw.name); if (typeof n !== 'string') return n; name = n }
    return { ok: true, data: { mode, lang: raw.lang, vtt, name } }
  }
  if (mode === 'translate') {
    for (const k of Object.keys(raw)) if (!['mode', 'lang', 'from'].includes(k)) return bad('unknown_field', k)
    if (raw.lang !== 'en' && raw.lang !== 'pt') return bad('invalid_field', 'lang')
    if (raw.from !== undefined && raw.from !== null && !isTrackId(raw.from)) return bad('invalid_field', 'from')
    return { ok: true, data: { mode, lang: raw.lang, from: (raw.from as string | undefined) ?? null } }
  }
  if (mode === 'generate') {
    for (const k of Object.keys(raw)) if (k !== 'mode') return bad('unknown_field', k)
    return { ok: true, data: { mode } }
  }
  return bad('invalid_field', 'mode')
}

/** Los textos que Mux manda en el cuerpo del error: `{ error: { type, messages } }` (el SDK lo guarda en `err.error`). */
function muxMessages(err: unknown): string[] {
  const body = (err as { error?: unknown } | null)?.error
  const inner = body && typeof body === 'object' && 'error' in body ? (body as { error?: unknown }).error : body
  if (!inner || typeof inner !== 'object') return []
  const { type, messages } = inner as { type?: unknown; messages?: unknown }
  return [...(typeof type === 'string' ? [type] : []), ...(Array.isArray(messages) ? messages.filter((m): m is string => typeof m === 'string') : [])]
}

/**
 * ¿Mux rechazó el pedido por el tope del plan (por ejemplo, el plan gratis con su máximo de videos)? Solo si el texto de Mux
 * nombra el plan o la facturación Y un límite: con las dos cosas a la vez no se confunde con un parámetro inválido. Si no
 * se puede saber con certeza, es false (y queda el «Mux rechazó el pedido» de siempre, con la sugerencia como segunda línea).
 */
export function isPlanLimit(err: unknown): boolean {
  const text = muxMessages(err).join(' ')
  return /\b(free plan|plan|billing|credit card|payment method|upgrade)\b/i.test(text) && /\b(limit(s|ed)?|exceed(s|ed)?|maximum|quota|reached)\b/i.test(text)
}

/**
 * Qué responder cuando falla una llamada a Mux. Tope del plan (ver isPlanLimit) → mux_plan_limit. 401/403 = la cuenta o el token no tiene permiso (por ejemplo, un token sin
 * Mux Robots al traducir) → mux_forbidden, que NO es «Mux no respondió». 5xx o falla de red → mux_error. Otro 4xx → Mux
 * rechazó el pedido (mux_rejected). Cualquier otra cosa → server_error. Nunca lleva detalles de Mux hacia afuera.
 */
export function muxFailure(err: unknown): { status: number; error: 'mux_plan_limit' | 'mux_forbidden' | 'mux_error' | 'mux_rejected' | 'server_error' } {
  const status = (err as { status?: unknown } | null)?.status
  const name = err instanceof Error ? err.name : ''
  if (typeof status === 'number' && status >= 400 && status < 500 && isPlanLimit(err)) return { status: 502, error: 'mux_plan_limit' }
  if (status === 401 || status === 403) return { status: 502, error: 'mux_forbidden' }
  if (typeof status === 'number' && status >= 500) return { status: 502, error: 'mux_error' }
  if (typeof status === 'number' && status >= 400) return { status: 502, error: 'mux_rejected' }
  if (/^APIConnection(Timeout)?Error$/.test(name) || (err instanceof TypeError && /fetch/i.test(err.message))) return { status: 502, error: 'mux_error' }
  return { status: 500, error: 'server_error' }
}

/** Texto corto y sin datos personales para guardar como motivo de un error de Mux. */
export function shortError(e: unknown): string {
  const raw = typeof e === 'string' ? e
    : e && typeof e === 'object' && Array.isArray((e as { messages?: unknown }).messages) ? ((e as { messages: unknown[] }).messages.filter(m => typeof m === 'string').join(' '))
      : e && typeof e === 'object' && typeof (e as { type?: unknown }).type === 'string' ? String((e as { type: string }).type)
        : ''
   
  const s = raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\S+@\S+/g, '[correo]').replace(/https?:\/\/\S+/g, '[url]').trim()
  return (s || 'Mux no pudo procesar el video').slice(0, 200)
}

// ── Pistas que llegan de Mux (lo comparten las clases y la página de venta) ──
export const GENERATED_ES_NAME = 'Español (automático)'
export const LANG_NAMES: Record<Locale, string> = { es: 'Español', en: 'English', pt: 'Português' }
const strOf = (v: unknown): string | undefined => (typeof v === 'string' && v.length > 0 ? v : undefined)
const statusFromMux = (s: unknown): TrackStatus => (s === 'ready' ? 'ready' : s === 'errored' ? 'errored' : 'preparing')
/** El tipo de pista sale de `text_source`: 'generated_vod' = subtítulos automáticos de Mux; si no, subida. */
export const kindFromMux = (src: unknown): TrackKind => (src === 'generated_vod' ? 'generated' : 'uploaded')
const rank: Record<TrackStatus, number> = { preparing: 0, ready: 1, errored: 1 }

/** Mezcla una pista de texto de Mux en la lista (sin bajar de 'ready' a 'preparing' si llegan desordenados). */
export function mergeTrack(tracks: TrackRow[], assetId: string, mt: Record<string, unknown>, forced?: TrackStatus): TrackRow[] {
  if (mt.type !== 'text' || mt.text_type === 'chapters') return tracks
  const id = strOf(mt.id)
  const lang = langOf(mt.language_code)
  if (!id || !lang) return tracks
  const status = forced ?? statusFromMux(mt.status)
  const out = tracks.map(t => ({ ...t }))
  let t = out.find(x => x.muxTrackId === id)
  // Una traducción pedida a Robots que todavía no sabía su pista: la primera pista nueva de ese idioma en ese asset.
  if (!t) t = out.find(x => !x.muxTrackId && x.jobId && x.assetId === assetId && x.lang === lang && x.status !== 'errored')
  if (t) {
    t.muxTrackId = id
    if (forced || rank[status] >= rank[t.status ?? 'preparing']) t.status = status
    if (!t.name && strOf(mt.name)) t.name = strOf(mt.name)
    return out
  }
  out.push({ lang, source: 'mux', muxTrackId: id, assetId, kind: kindFromMux(mt.text_source), name: strOf(mt.name) ?? LANG_NAMES[lang], status, hidden: false })
  return out
}

/** Parámetros del trabajo de traducción de subtítulos de Mux Robots (sin doblaje; nunca pisa una pista que ya exista). */
export const translateParams = (assetId: string, trackId: string, to: 'en' | 'pt') => ({
  asset_id: assetId, track_id: trackId, to_language_code: to, upload_to_mux: true, replace_existing_tracks: 'fail' as const,
  never_translate: ['Estrategas IA', 'Academia Creador'],
})
