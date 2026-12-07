// Idiomas y tipos compartidos (copia reducida de la plataforma de Estrategas IA).
export const LOCALES = ['es', 'pt', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'es'
export const isLocale = (v: unknown): v is Locale => typeof v === 'string' && (LOCALES as readonly string[]).includes(v)

export const VIDEO_STATUSES = ['none', 'uploading', 'processing', 'ready', 'errored'] as const
export type VideoStatus = (typeof VIDEO_STATUSES)[number]
export const PENDING_STATUSES = ['uploading', 'processing', 'errored'] as const
export type PendingStatus = (typeof PENDING_STATUSES)[number]
export const TRACK_KINDS = ['generated', 'uploaded', 'translated'] as const
export type TrackKind = (typeof TRACK_KINDS)[number]
export const TRACK_STATUSES = ['preparing', 'ready', 'errored'] as const
export type TrackStatus = (typeof TRACK_STATUSES)[number]

export const SLUG_RE = /^[a-z0-9-]{3,60}$/
export const isSlug = (v: unknown): v is string => typeof v === 'string' && SLUG_RE.test(v)
