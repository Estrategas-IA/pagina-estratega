// Puro (sin server-only): los medios de la página de venta (portada `/`). Lo comparten el servidor (venta-medios.ts), las
// rutas /api/admin/venta/*, el admin «Página de venta», la página (Hero, Formatos, Accesos) y los tests.
//
// Tres zonas, separadas de la Academia (nunca son una AcademyLesson ni el `video` de una clase):
// - hero: un video de venta horizontal (16:9) que explica qué es Estrategas IA.
// - accesos: 1 video para los dos accesos, o 2 (uno del Acceso Creador y otro del Acceso Estratega), también horizontales.
// - showcase: la sección #formatos como lista ordenable de ítems (video, image, carousel, beforeAfter).
// Mientras un video de Mux no esté listo, la página usa el clip de demostración de public/plantillas/v/ o el estado
// «Llega pronto»: nunca un reproductor roto ni un hueco.

import type { Locale } from './content-shared'
import { defaultTrackFor, visibleTracks, type PlaybackTrack, type VideoRow } from './lesson-video-shared'

export const VENTA_ZONES = ['hero', 'accesos', 'showcase'] as const
export type VentaZone = typeof VENTA_ZONES[number]
export const SHOWCASE_KINDS = ['video', 'image', 'carousel', 'beforeAfter'] as const
export type ShowcaseKind = typeof SHOWCASE_KINDS[number]
export type VentaKind = ShowcaseKind
export const VENTA_SLOTS = ['principal', 'ambos', 'creador', 'estratega'] as const
export type VentaSlot = typeof VENTA_SLOTS[number]
/** Parte de un ítem con video: `a` (el único, o el «antes») y `b` (el «después» de un antes y después). */
export const PARTES = ['a', 'b'] as const
export type Parte = typeof PARTES[number]

export const isShowcaseKind = (v: unknown): v is ShowcaseKind => typeof v === 'string' && (SHOWCASE_KINDS as readonly string[]).includes(v)
export const isParte = (v: unknown): v is Parte => v === 'a' || v === 'b'

/** Prefijo del passthrough en Mux: separa estos videos de las clases (passthrough = id de la lección) y de las bibliotecas («lib:»). */
export const VENTA_PREFIX = 'venta:'
const VENTA_PASS = /^venta:([a-f0-9]{24})\.(a|b)$/
export const ventaPassthrough = (itemId: string, parte: Parte): string => `${VENTA_PREFIX}${itemId}.${parte}`
export function parseVentaPassthrough(v: unknown): { itemId: string; parte: Parte } | null {
  const m = typeof v === 'string' ? VENTA_PASS.exec(v) : null
  return m ? { itemId: m[1], parte: m[2] as Parte } : null
}

// ── Clips de demostración (public/plantillas/v/) ─────────────────────────────
// Lista cerrada: en Mongo solo se guarda la clave, nunca una URL. Las direcciones no se repiten en la página (`?h=`):
// Chrome traba la segunda descarga de un archivo mientras baja la primera.
export const PLANTILLAS = {
  'v1-h1': { src: '/plantillas/v/v1.mp4?h=1', poster: '/plantillas/v/v1.jpg' },
  v2: { src: '/plantillas/v/v2.mp4', poster: '/plantillas/v/v2.jpg' },
  v3: { src: '/plantillas/v/v3.mp4', poster: '/plantillas/v/v3.jpg' },
  'veluma-antes': { src: '/plantillas/v/veluma-antes.mp4', poster: '/plantillas/v/veluma-antes.jpg' },
  'veluma-despues-h1': { src: '/plantillas/v/veluma-despues.mp4?h=1', poster: '/plantillas/v/veluma-despues.jpg' },
  // Hero y accesos: sin autoplay (se piden al tocar Play), con su propia dirección.
  'hero-demo': { src: '/plantillas/v/veluma-despues.mp4?h=2', poster: '/plantillas/v/veluma-despues.jpg' },
  'accesos-ambos': { src: '/plantillas/v/v1.mp4?h=2', poster: '/plantillas/v/v1.jpg' },
  'accesos-creador': { src: '/plantillas/v/v2.mp4?h=2', poster: '/plantillas/v/v2.jpg' },
  'accesos-estratega': { src: '/plantillas/v/v3.mp4?h=2', poster: '/plantillas/v/v3.jpg' },
} as const
export type PlantillaKey = keyof typeof PLANTILLAS
export const isPlantilla = (v: unknown): v is PlantillaKey => typeof v === 'string' && Object.prototype.hasOwnProperty.call(PLANTILLAS, v)

/** Portadas borrosas de las tarjetas «Llega pronto». */
export const PRONTO_POSTERS = ['v4', 'v2', 'v3'] as const
export type ProntoPoster = typeof PRONTO_POSTERS[number]
const isProntoPoster = (v: unknown): v is ProntoPoster => typeof v === 'string' && (PRONTO_POSTERS as readonly string[]).includes(v)
export const prontoPoster = (k: unknown): string => `/plantillas/v/${isProntoPoster(k) ? k : 'v4'}.jpg`

// ── Lo que se guarda (filas de Mongo, sin _id de Mongoose) ─────────────────────
export interface VentaImageRow { key: string; fileId?: unknown; width?: number; height?: number }
export interface VentaItemRow {
  _id: unknown
  zone: VentaZone
  kind: VentaKind
  slot?: VentaSlot | null
  order: number
  label?: Partial<Record<Locale, string>> | null
  /** Etiqueta por defecto (el copy de siempre, ya traducido): 'items.0'…'items.5', 'imagen', 'carrusel' o 'ba'. */
  copyKey?: string | null
  fallback?: Partial<Record<Parte, PlantillaKey>> | null
  pronto?: ProntoPoster | null
  subtitles?: boolean
  videos?: Partial<Record<Parte, VideoRow>> | null
  images?: VentaImageRow[]
}

// ── Seed: la página tal como se ve hoy ────────────────────────────────────────
export type SeedItem = Omit<VentaItemRow, '_id'>
export const SEED_ITEMS: SeedItem[] = [
  { zone: 'hero', kind: 'video', slot: 'principal', order: 0, copyKey: null, fallback: { a: 'hero-demo' }, subtitles: true },
  { zone: 'accesos', kind: 'video', slot: 'ambos', order: 0, copyKey: null, fallback: { a: 'accesos-ambos' }, subtitles: true },
  { zone: 'accesos', kind: 'video', slot: 'creador', order: 1, copyKey: null, fallback: { a: 'accesos-creador' }, subtitles: true },
  { zone: 'accesos', kind: 'video', slot: 'estratega', order: 2, copyKey: null, fallback: { a: 'accesos-estratega' }, subtitles: true },
  { zone: 'showcase', kind: 'video', order: 0, copyKey: 'items.0', fallback: { a: 'v1-h1' }, subtitles: false },
  { zone: 'showcase', kind: 'video', order: 1, copyKey: 'items.1', fallback: { a: 'v2' }, subtitles: false },
  { zone: 'showcase', kind: 'video', order: 2, copyKey: 'items.2', fallback: { a: 'v3' }, subtitles: false },
  { zone: 'showcase', kind: 'video', order: 3, copyKey: 'items.3', pronto: 'v4', subtitles: false },
  { zone: 'showcase', kind: 'video', order: 4, copyKey: 'items.4', pronto: 'v2', subtitles: false },
  { zone: 'showcase', kind: 'video', order: 5, copyKey: 'items.5', pronto: 'v3', subtitles: false },
  { zone: 'showcase', kind: 'image', order: 6, copyKey: 'imagen', subtitles: false },
  { zone: 'showcase', kind: 'carousel', order: 7, copyKey: 'carrusel', subtitles: false },
  { zone: 'showcase', kind: 'beforeAfter', order: 8, copyKey: 'ba', fallback: { a: 'veluma-antes', b: 'veluma-despues-h1' }, subtitles: false },
]

// ── Lo que ve la página (nunca assetId, uploadId ni un pathname) ──────────────
/** Video listo en Mux (política pública: el playbackId basta, sin tokens). */
export interface MedioMux { kind: 'mux'; playbackId: string; poster: string; durationSec: number; tracks: PlaybackTrack[]; defaultTrack: string | null }
/** Clip de demostración de public/plantillas/v/. */
export interface MedioDemo { kind: 'demo'; src: string; poster: string }
/** Sin medio todavía: maqueta, portada borrosa y «Llega pronto». */
export interface MedioPronto { kind: 'pronto'; poster: string }
export type MedioVideo = MedioMux | MedioDemo | MedioPronto

export interface ImagenVenta { src: string; width: number; height: number }
export interface ShowcaseItemView {
  id: string
  kind: ShowcaseKind
  /** La etiqueta escrita en el admin para este idioma; null = la del copy (copyKey). */
  label: string | null
  copyKey: string | null
  a: MedioVideo | null
  b: MedioVideo | null
  images: ImagenVenta[]
}
export interface MediosVenta {
  hero: MedioVideo
  accesos: { modo: 1 | 2; ambos: MedioVideo; creador: MedioVideo; estratega: MedioVideo }
  showcase: ShowcaseItemView[]
}

export const muxPoster = (playbackId: string, width = 640): string => `https://image.mux.com/${encodeURIComponent(playbackId)}/thumbnail.jpg?width=${width}&fit_mode=preserve`
export const muxStream = (playbackId: string): string => `https://stream.mux.com/${encodeURIComponent(playbackId)}.m3u8`
export const imagenSrc = (key: string): string => `/api/venta/imagen/${encodeURIComponent(key)}`

/** ¿Este video ya se puede ver desde Mux? Solo con estado 'ready' y playbackId. */
export const muxReady = (v: VideoRow | null | undefined): v is VideoRow & { playbackId: string } => v?.status === 'ready' && typeof v.playbackId === 'string' && v.playbackId.length > 0

/** El medio de una parte: Mux si está listo; si no, la demostración; si no hay, «Llega pronto». */
export function medioDe(v: VideoRow | null | undefined, fallback: PlantillaKey | null | undefined, pronto: unknown, locale: Locale, posterWidth = 640): MedioVideo {
  if (muxReady(v)) {
    return { kind: 'mux', playbackId: v.playbackId, poster: muxPoster(v.playbackId, posterWidth), durationSec: Number(v.durationSec) || 0, tracks: visibleTracks(v), defaultTrack: defaultTrackFor(v, locale) }
  }
  if (fallback && isPlantilla(fallback)) return { kind: 'demo', ...PLANTILLAS[fallback] }
  return { kind: 'pronto', poster: prontoPoster(pronto) }
}

function slotOf<R extends Pick<VentaItemRow, 'zone' | 'slot'>>(rows: R[], zone: VentaZone, slot: VentaSlot): R | undefined {
  return rows.find(r => r.zone === zone && r.slot === slot)
}
const SEED_FALLBACK = (zone: VentaZone, slot: VentaSlot) => slotOf(SEED_ITEMS, zone, slot)?.fallback?.a ?? null

/** Arma lo que ve la página a partir de las filas (o del seed si todavía no hay ninguna). */
export function mediosView(rows: VentaItemRow[] | null, modo: 1 | 2, locale: Locale): MediosVenta {
  const src: Array<VentaItemRow | (SeedItem & { _id: string })> = rows && rows.length ? rows : SEED_ITEMS.map((r, i) => ({ ...r, _id: `seed${i}` }))
  const fixed = (zone: VentaZone, slot: VentaSlot): MedioVideo => {
    const r = slotOf(src, zone, slot)
    // Hero y accesos son videos de venta horizontales (16:9) y anchos: portada de Mux más grande.
    return medioDe(r?.videos?.a, r ? r.fallback?.a ?? null : SEED_FALLBACK(zone, slot), r?.pronto, locale, 1280)
  }
  const showcase = src
    .filter(r => r.zone === 'showcase' && isShowcaseKind(r.kind))
    .sort((x, y) => (x.order ?? 0) - (y.order ?? 0))
    .map((r): ShowcaseItemView => {
      const conVideo = r.kind === 'video' || r.kind === 'beforeAfter'
      return {
        id: String(r._id),
        kind: r.kind,
        label: labelFor(r.label, locale),
        copyKey: r.copyKey ?? null,
        a: conVideo ? medioDe(r.videos?.a, r.fallback?.a, r.pronto, locale) : null,
        b: r.kind === 'beforeAfter' ? medioDe(r.videos?.b, r.fallback?.b, r.pronto, locale) : null,
        images: r.kind === 'image' || r.kind === 'carousel'
          ? (r.images ?? []).filter(im => im.key && im.fileId).map(im => ({ src: imagenSrc(im.key), width: Number(im.width) || 0, height: Number(im.height) || 0 }))
          : [],
      }
    })
  return {
    hero: fixed('hero', 'principal'),
    accesos: { modo, ambos: fixed('accesos', 'ambos'), creador: fixed('accesos', 'creador'), estratega: fixed('accesos', 'estratega') },
    showcase,
  }
}

/** La etiqueta del idioma; sin ella, null (la tarjeta usa la del copy, ya traducida). Nunca el español en otra página. */
export function labelFor(label: Partial<Record<Locale, string>> | null | undefined, locale: Locale): string | null {
  const t = label?.[locale]?.trim()
  return t ? t : null
}

/** Textos del copy de #formatos que sirven de etiqueta por defecto. */
export function copyLabel(copyKey: string | null, f: { items: string[]; imagen: string; carrusel: string }, ba: { h2: string }): string {
  if (!copyKey) return ''
  const m = /^items\.(\d)$/.exec(copyKey)
  if (m) return f.items[Number(m[1])] ?? ''
  if (copyKey === 'imagen') return f.imagen
  if (copyKey === 'carrusel') return f.carrusel
  if (copyKey === 'ba') return ba.h2
  return ''
}

// ── Límites y validación de lo que manda el admin ─────────────────────────────
export const LABEL_MAX = 80
export const MAX_SHOWCASE = 24
export const MAX_IMAGES: Record<'image' | 'carousel', number> = { image: 2, carousel: 10 }
export const VENTA_IMG_MAX_BYTES = 4 * 1024 * 1024
export const VENTA_IMG_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const
export type VentaImgType = keyof typeof VENTA_IMG_TYPES
export const IMG_KEY_RE = /^[a-z0-9]{16,32}$/

type Bad = { ok: false; error: string; field?: string }
const bad = (error: string, field?: string): Bad => ({ ok: false, error, field })
const CONTROL = /[\u0000-\u001f\u007f]/

function cleanLabel(raw: unknown): { ok: true; label: Partial<Record<Locale, string>> } | Bad {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return bad('invalid_field', 'label')
  const out: Partial<Record<Locale, string>> = {}
  for (const l of ['es', 'en', 'pt'] as const) {
    const v = (raw as Record<string, unknown>)[l]
    if (v === undefined || v === null) continue
    if (typeof v !== 'string' || CONTROL.test(v)) return bad('invalid_field', `label.${l}`)
    const t = v.trim()
    if (t.length > LABEL_MAX) return bad('too_long', `label.${l}`)
    out[l] = t
  }
  return { ok: true, label: out }
}

/** POST /api/admin/venta: un ítem nuevo del showcase. */
export function validateCreate(raw: Record<string, unknown>): { ok: true; data: { kind: ShowcaseKind; label: Partial<Record<Locale, string>> } } | Bad {
  if (!isShowcaseKind(raw.kind)) return bad('invalid_field', 'kind')
  const l = raw.label === undefined ? { ok: true as const, label: {} } : cleanLabel(raw.label)
  if (!l.ok) return l
  return { ok: true, data: { kind: raw.kind, label: l.label } }
}

export interface ItemPatch { label?: Partial<Record<Locale, string>>; images?: string[]; subtitles?: boolean }
/** PATCH /api/admin/venta/[id]: etiqueta, orden de las imágenes (claves) o subtítulos de un clip del showcase. */
export function validatePatch(raw: Record<string, unknown>): { ok: true; data: ItemPatch } | Bad {
  const out: ItemPatch = {}
  if (raw.label !== undefined) { const l = cleanLabel(raw.label); if (!l.ok) return l; out.label = l.label }
  if (raw.images !== undefined) {
    if (!Array.isArray(raw.images) || raw.images.length > 20 || !raw.images.every(k => typeof k === 'string' && IMG_KEY_RE.test(k))) return bad('invalid_field', 'images')
    if (new Set(raw.images).size !== raw.images.length) return bad('invalid_field', 'images')
    out.images = raw.images as string[]
  }
  if (raw.subtitles !== undefined) { if (typeof raw.subtitles !== 'boolean') return bad('invalid_field', 'subtitles'); out.subtitles = raw.subtitles }
  if (!Object.keys(out).length) return bad('empty_patch')
  return { ok: true, data: out }
}

/** PUT /api/admin/venta/orden: los ids del showcase en el orden nuevo (todos, sin repetir). */
export function validateOrder(raw: Record<string, unknown>): { ok: true; ids: string[] } | Bad {
  const ids = raw.ids
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_SHOWCASE) return bad('invalid_field', 'ids')
  if (!ids.every(i => typeof i === 'string' && /^[a-f0-9]{24}$/.test(i)) || new Set(ids).size !== ids.length) return bad('invalid_field', 'ids')
  return { ok: true, ids: ids as string[] }
}

/** PUT /api/admin/venta/accesos: 1 video para los dos accesos o 2 (uno por acceso). */
export function validateModo(raw: Record<string, unknown>): { ok: true; modo: 1 | 2 } | Bad {
  return raw.modo === 1 || raw.modo === 2 ? { ok: true, modo: raw.modo } : bad('invalid_field', 'modo')
}

/** POST /api/admin/venta/[id]/video: qué parte se sube (`b` solo en un antes y después). */
export function validateUpload(raw: Record<string, unknown>): { ok: true; parte: Parte } | Bad {
  const p = raw.parte === undefined ? 'a' : raw.parte
  return isParte(p) ? { ok: true, parte: p } : bad('invalid_field', 'parte')
}

// ── Admin: cómo se ve cada ítem (sin ids de Mux ni pathnames) ─────────────────
export type VentaVideoState = 'demo' | 'pronto' | 'uploading' | 'processing' | 'ready' | 'errored'
export interface AdminVentaVideo {
  state: VentaVideoState
  /** Un reemplazo en curso: el video actual sigue en la página hasta que este quede listo. */
  replacing: 'uploading' | 'processing' | 'errored' | null
  error: string | null
  durationSec: number
  poster: string | null
  tracks: Array<{ lang: Locale; status: 'preparing' | 'ready' | 'errored'; kind: string }>
}
export interface AdminVentaItem {
  id: string
  zone: VentaZone
  kind: VentaKind
  slot: VentaSlot | null
  order: number
  label: Partial<Record<Locale, string>>
  copyKey: string | null
  subtitles: boolean
  a: AdminVentaVideo | null
  b: AdminVentaVideo | null
  images: Array<{ key: string; src: string; width: number; height: number }>
}
export interface AdminVentaState { modo: 1 | 2; configured: { mux: boolean; storage: boolean }; items: AdminVentaItem[] }

export function adminVideo(v: VideoRow | null | undefined, fallback: PlantillaKey | null | undefined, pronto: unknown): AdminVentaVideo {
  const p = v?.pending
  const replacing = p?.status === 'uploading' || p?.status === 'processing' || p?.status === 'errored' ? p.status : null
  const base = { replacing, error: (p?.status === 'errored' ? p.error : v?.status === 'errored' ? v.error : null) ?? null, durationSec: Number(v?.durationSec) || 0 }
  const tracks = (v?.tracks ?? []).filter(t => t.assetId === v?.assetId).map(t => ({ lang: t.lang, status: t.status ?? 'preparing', kind: t.kind ?? 'uploaded' }))
  if (muxReady(v)) return { state: 'ready', ...base, poster: muxPoster(v.playbackId, 320), tracks }
  if (v?.status === 'uploading' || v?.status === 'processing' || v?.status === 'errored') {
    const demo = medioDe(null, fallback, pronto, 'es')
    return { state: v.status, ...base, poster: demo.poster, tracks }
  }
  const demo = medioDe(null, fallback, pronto, 'es')
  return { state: demo.kind === 'demo' ? 'demo' : 'pronto', ...base, poster: demo.poster, tracks: [] }
}

export function toAdminItem(r: VentaItemRow): AdminVentaItem {
  const conVideo = r.kind === 'video' || r.kind === 'beforeAfter'
  return {
    id: String(r._id), zone: r.zone, kind: r.kind, slot: r.slot ?? null, order: r.order ?? 0,
    label: { ...(r.label ?? {}) }, copyKey: r.copyKey ?? null,
    subtitles: r.zone === 'showcase' ? r.subtitles === true : true,
    a: conVideo ? adminVideo(r.videos?.a, r.fallback?.a, r.pronto) : null,
    b: r.kind === 'beforeAfter' ? adminVideo(r.videos?.b, r.fallback?.b, r.pronto) : null,
    images: (r.images ?? []).filter(im => im.key && im.fileId).map(im => ({ key: im.key, src: imagenSrc(im.key), width: Number(im.width) || 0, height: Number(im.height) || 0 })),
  }
}

/** ¿Algo del lado de Mux sigue en marcha? Entonces el admin consulta el estado cada pocos segundos. */
export const ventaNeedsPolling = (s: AdminVentaState | null): boolean => Boolean(s?.items.some(i => [i.a, i.b].some(v => v && (v.state === 'uploading' || v.state === 'processing' || v.replacing === 'uploading' || v.replacing === 'processing' || v.tracks.some(t => t.status === 'preparing')))))
