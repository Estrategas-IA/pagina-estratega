// Puro (sin DOM): cuánto tiene que subir un flotante (el selector de idioma) para no quedar encima de nada.
// `pill` es su caja en su lugar de siempre (sin subir) y `obstacles` lo que no debe tapar (el aviso de cookies, el texto
// y los links del pie), todo en coordenadas de la ventana. Sube lo justo: hasta quedar `gap` px arriba del obstáculo
// más bajo con el que choca y, si ahí choca con otro, arriba de ese, y así. Solo cuentan los que se cruzan en horizontal.

export type Box = { top: number; bottom: number; left: number; right: number }

export function liftToClear(pill: Box, obstacles: readonly Box[], gap = 8): number {
  let lift = 0
  for (let i = 0; i <= obstacles.length; i++) {
    const top = pill.top - lift
    const bottom = pill.bottom - lift
    let need = lift
    for (const o of obstacles) {
      if (o.right - o.left <= 0 || o.bottom - o.top <= 0) continue // sin caja (oculto)
      if (o.right <= pill.left - gap || o.left >= pill.right + gap) continue // no se cruzan en horizontal
      if (o.bottom <= top - gap || o.top >= bottom + gap) continue // ya libre en vertical
      need = Math.max(need, pill.bottom - o.top + gap)
    }
    if (need === lift) return Math.round(lift)
    lift = need
  }
  return Math.round(lift)
}
