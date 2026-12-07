import { DEFAULT_PAGE_PALETTE, PALETAS_LUZ, isPagePaletteId, type PagePaletteId } from '@/app/lib/portfolio-rules'

// Paletas de la página de un Estratega (/e/[slug] y su vista previa del panel): las 10 claras de 4 colores (PALETAS_LUZ).
// Cada una viste TODA la página v2 con el mismo diseño claro de la portada. La estructura, el copy, la letra y el
// movimiento son los de VentaV2.
//
// Cómo: la v2 pinta con los colores de la marca (--burdeos, --crema, --celeste…) y con unos pocos colores fijos que
// quedaron como `var(--p-…, <el mismo color>)` (venta-v2.css y v2/*.tsx). Bajo `.v2.paleta-<id>` se redefinen esas
// variables con los colores de la paleta; la portada `/` no lleva clase de paleta y queda exacta con su look oficial.

/* ── color ─────────────────────────────────────────────────────────────────────────────────────────────────────────── */

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const hex = (c: number[]) => '#' + c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('').toUpperCase()
/** `a` mezclado con `b` (t = cuánto de `b`). */
export const mezcla = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)) }
const lum = (h: string) => { const [r, g, b] = rgb(h).map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
/** Contraste WCAG entre dos colores #RRGGBB. */
export function contraste(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

/* ── tokens ────────────────────────────────────────────────────────────────────────────────────────────────────────── */

/** Variables que redefine una paleta (nombre de la variable → color). */
export type Tokens = Record<string, string>

/** Oscurece `fondo` hacia `tinta` hasta que todos los `textos` lleguen a `min` sobre él. */
function fondoQueSeLea(fondo: string, tinta: string, textos: string[], min: number): string {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const f = mezcla(fondo, tinta, t)
    if (textos.every(x => contraste(x, f) >= min)) return f
  }
  return tinta
}
/** Aclara `texto` hacia blanco hasta que llegue a `min` sobre todos los `fondos`. */
function textoQueSeLea(texto: string, fondos: string[], min: number): string {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    const x = mezcla(texto, '#FFFFFF', t)
    if (fondos.every(f => contraste(x, f) >= min)) return x
  }
  return '#FFFFFF'
}

/* ── paletas claras ────────────────────────────────────────────────────────────────────────────────────────────────── */

// Las claras (PALETAS_LUZ) visten la página con el MISMO diseño claro de la portada (las reglas de venta-v2.css bajo
// `.v2:is(:not([class*="paleta-"]),.luz)`): el inicio en el pastel, tarjetas pastel, secciones oscuras en la tinta y
// el cierre en el segundo pastel. Cuatro colores con los papeles de la marca: fondo pastel → --mantequilla, segundo
// pastel → --celeste, color fuerte → --burdeos y tinta → --espresso; el resto sale de mezclarlos.
function tokensLuz([pastel, pastel2, fuerte, tinta]: readonly string[]): Tokens {
  const crema = mezcla(pastel, '#FFFFFF', 0.72)
  const crema2 = mezcla(pastel, '#FFFFFF', 0.5)
  const espresso = tinta
  const espresso2 = mezcla(tinta, fuerte, 0.12)
  const profundo = mezcla(tinta, '#000000', 0.2)
  const rubi = mezcla(fuerte, '#FFFFFF', 0.1)
  const vivo = mezcla(fuerte, '#FFFFFF', 0.16)
  const hondo = mezcla(fuerte, '#000000', 0.35)
  const oscuros = [espresso, espresso2, profundo]
  const cacao = fondoQueSeLea(mezcla(tinta, fuerte, 0.3), tinta, [crema, crema2, pastel], 4.5)
  return {
    '--crema': crema, '--crema-2': crema2, '--blanco': '#FFFFFF', '--borde-claro': mezcla(pastel, tinta, 0.12),
    '--espresso': espresso, '--espresso-2': espresso2, '--espresso-profundo': profundo, '--cacao': cacao,
    '--burdeos': fuerte, '--rubi': rubi, '--mantequilla': pastel, '--celeste': pastel2,
    '--texto-claro-2': cacao, '--texto-oscuro-2': textoQueSeLea(mezcla(pastel, tinta, 0.18), oscuros, 4.5), '--texto-oscuro-3': textoQueSeLea(mezcla(pastel, tinta, 0.3), oscuros, 4.5),
    '--p-hero-a': rubi, '--p-vivo': vivo, '--p-hondo': hondo, '--p-vivo-l': mezcla(vivo, pastel, 0.4),
    '--p-mant-l': mezcla(pastel, '#FFFFFF', 0.4), '--p-mant-d': mezcla(pastel, fuerte, 0.12),
    '--p-cel-d': mezcla(pastel2, fuerte, 0.35), '--p-cel-l': mezcla(pastel2, '#FFFFFF', 0.6), '--p-esp-l': mezcla(espresso2, fuerte, 0.25),
    '--p-vivo-rgb': rgb(vivo).join(','), '--p-vino-rgb': rgb(fuerte).join(','), '--p-rubi-rgb': rgb(rubi).join(','),
    '--p-sombra-rgb': rgb(mezcla(tinta, '#000000', 0.3)).join(','), '--p-mant-rgb': rgb(pastel).join(','),
    '--p-cel-rgb': rgb(pastel2).join(','), '--p-crema-rgb': rgb(crema).join(','), '--p-esp-rgb': rgb(espresso).join(','),
  }
}

/** Tokens de cada paleta (calculados una vez). */
export const PALETAS_VENTA = Object.fromEntries(PALETAS_LUZ.map(p => [p.id, tokensLuz(p.colors)])) as Record<PagePaletteId, Tokens>

/** La paleta que se usa: la guardada si es de la lista; si no (o una vieja, como coral), la primera (Durazno). Nunca el look oficial de la portada. */
export const paletaVenta = (id: unknown): PagePaletteId => (isPagePaletteId(id) ? id : DEFAULT_PAGE_PALETTE)

/** El CSS de una paleta: sus variables bajo `.v2.paleta-<id>` (solo la elegida va en la página) y el body con su Crema
 *  y su tinta, para que el rebote del scroll en el celular no muestre la de la marca. Van los colores literales: las
 *  variables viven en el div .v2 y en el body `var(--crema)` sería la Crema de la marca. */
export function paletaCss(id: PagePaletteId): string {
  const t = PALETAS_VENTA[id]
  // Como la portada: el body en su pastel (el rebote del scroll arriba es el del inicio).
  return `.v2.paleta-${id}{${Object.entries(t).map(([k, v]) => `${k}:${v}`).join(';')}}body:has(.v2.paleta-${id}){background:${t['--mantequilla']}!important;color:${t['--espresso']}!important;line-height:normal}`
}

/** Pares texto/fondo de una paleta clara (el diseño claro de la portada): el color fuerte y la tinta sobre los dos
 *  pasteles y la crema, la crema sobre los botones del color fuerte, y los textos claros sobre las secciones oscuras. */
export function paresDeContrasteLuz(t: Tokens): Array<{ texto: string; fondo: string; min: number; que: string }> {
  const pares: Array<{ texto: string; fondo: string; min: number; que: string }> = []
  for (const f of ['--mantequilla', '--celeste', '--crema', '--crema-2', '--p-mant-l', '--p-cel-l']) for (const x of ['--burdeos', '--espresso', '--cacao']) pares.push({ texto: t[x], fondo: t[f], min: 4.5, que: `${x} sobre ${f}` })
  for (const f of ['--burdeos', '--rubi', '--p-vivo']) pares.push({ texto: t['--crema'], fondo: t[f], min: 4.5, que: `--crema sobre ${f}` })
  for (const f of ['--espresso', '--espresso-2', '--espresso-profundo']) for (const x of ['--crema', '--mantequilla', '--celeste', '--texto-oscuro-2', '--texto-oscuro-3']) pares.push({ texto: t[x], fondo: t[f], min: 4.5, que: `${x} sobre ${f}` })
  pares.push({ texto: t['--mantequilla'], fondo: t['--burdeos'], min: 4.5, que: '--mantequilla sobre --burdeos' })
  return pares
}
