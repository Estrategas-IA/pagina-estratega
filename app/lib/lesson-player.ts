// Puro (sin server-only): lo usan el reproductor de la alumna, la vista previa del admin y los tests.
import type { PlaybackTrack } from './lesson-video-shared'
import { isSlug } from './content-shared'

/** Lo mínimo de un TextTrack del navegador que hace falta para elegir subtítulos. */
export interface TextTrackLike { kind: string; label: string; language: string; mode: string }

/**
 * Enciende la pista por defecto y apaga las demás. El reproductor recibe las pistas por el manifiesto HLS de Mux:
 * se reconocen por el nombre (el mismo que en Mux, el admin lo cambia en los dos lados) y, si no, por el idioma.
 * Sin pista por defecto (o si no está en el manifiesto) quedan todas apagadas. Devuelve la que quedó encendida.
 */
export function applyDefaultTrack(list: ArrayLike<TextTrackLike>, tracks: PlaybackTrack[], defaultId: string | null): TextTrackLike | null {
  const want = defaultId ? tracks.find(t => t.id === defaultId) ?? null : null
  const items = Array.from(list).filter(t => t.kind === 'subtitles' || t.kind === 'captions')
  const lang = (s: string) => s.toLowerCase().split(/[-_]/)[0]
  const pick = want
    ? items.find(t => want.name && t.label === want.name) ?? items.find(t => lang(t.language) === want.lang) ?? null
    : null
  for (const t of items) t.mode = t === pick ? 'showing' : 'disabled'
  return pick
}

// ── Copia en este navegador (caché) ───────────────────────────────────────────
// El progreso vive en Mongo (lesson-progress.ts). El reproductor deja además esta copia: la migración la sube una vez
// (ProgressStore) y, si una página no pudo leer Mongo, se usa para no mostrar todo en cero. Solo slugs y números.
export const POS_PREFIX = 'eia:pos:'
export const DONE_PREFIX = 'eia:done:'
export const LAST_KEY = 'eia:last'
export interface LastLesson { slug: string; at: number; ended: boolean }

export function parseLast(raw: unknown): LastLesson | null {
  if (typeof raw !== 'string' || !raw) return null
  try {
    const v = JSON.parse(raw) as Partial<LastLesson>
    if (!isSlug(v?.slug)) return null
    return { slug: v.slug, at: typeof v.at === 'number' && Number.isFinite(v.at) ? v.at : 0, ended: v.ended === true }
  } catch { return null }
}

/** Escribe la copia del navegador (posición, última clase y vista). Nunca lanza. */
export function cacheProgress(slug: string, pos: number | null, opts: { ended?: boolean; done?: boolean } = {}): void {
  if (!isSlug(slug)) return
  try {
    const ls = window.localStorage
    if (pos === null) ls.removeItem(POS_PREFIX + slug)
    else ls.setItem(POS_PREFIX + slug, String(Math.floor(pos)))
    ls.setItem(LAST_KEY, JSON.stringify({ slug, at: Date.now(), ended: opts.ended === true }))
    if (opts.done) ls.setItem(DONE_PREFIX + slug, '1')
  } catch { /* modo privado o sin almacenamiento: no pasa nada */ }
}

/** 754 → '12:34'; 3725 → '1:02:05'. */
export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? `${h}:` : ''}${mm}:${String(r).padStart(2, '0')}`
}
