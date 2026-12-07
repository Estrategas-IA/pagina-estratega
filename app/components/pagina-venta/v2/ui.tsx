import { Fragment, type CSSProperties, type ReactNode } from 'react'

// Piezas que se repiten en la portada v2. Los estilos son los del HTML aprobado (design/venta-v2/pagina_venta_v2.html),
// copiados tal cual como texto CSS: así se pueden comparar línea a línea con el diseño. Los colores de la marca van con
// sus variables (mismos valores) y las fuentes con las de next/font (mismas familias).

/** Un `style="…"` del HTML como objeto de React (mismas propiedades y valores; las variables `--x` quedan igual). */
export function s(css: string): CSSProperties {
  const o: Record<string, string> = {}
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':')
    if (i < 0) continue
    const k = decl.slice(0, i).trim()
    if (!k) continue
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase())] = decl.slice(i + 1).trim()
  }
  return o as CSSProperties
}

/** Texto con `*itálica*` y `**negrita**` (copy-v2.json). `em` y `strong` son los estilos de cada parte. */
export function rico(text: string, o: { em?: CSSProperties; strong?: CSSProperties } = {}): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map((p, i) => {
    if (p.startsWith('**')) return <strong key={i} style={o.strong}>{p.slice(2, -2)}</strong>
    if (p.startsWith('*')) return <span key={i} style={o.em}>{p.slice(1, -1)}</span>
    return p
  })
}

/** Mancha de color que se desplaza (16–22 s, ida y vuelta). `at`: dónde va (left/top/right/bottom y, si hace falta, margen). */
export function Blob({ at, size, c, d }: { at: string; size: number; c: string; d: number }) {
  return <div className="blob" style={s(`position: absolute; ${at}; width: ${size}px; height: ${size}px; border-radius: 50%; background: radial-gradient(circle, ${c} 0%, rgba(0,0,0,0) 68%); animation: v2-drift ${d}s ease-in-out infinite alternate`)} />
}

/** Textura de pared (filtro SVG `wall`) en soft-light sobre la sección. */
export function Wall() {
  return <svg aria-hidden="true" className="wall" style={s('position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; mix-blend-mode: soft-light; opacity: .55')}><rect width="100%" height="100%" filter="url(#wall)" /></svg>
}

const ORBES = {
  mantequilla: 'radial-gradient(circle at 32% 28%,var(--p-mant-l, #FFFDF0) 0%,var(--mantequilla) 38%,var(--p-mant-d, #CDBB7A) 100%)',
  rubi: 'radial-gradient(circle at 32% 28%,var(--p-vivo-l, #C2414A) 0%,var(--p-vivo, #7A1418) 45%,var(--p-hondo, #3A0A0D) 100%)',
  celeste: 'radial-gradient(circle at 32% 28%,var(--p-cel-l, #EEF4FB) 0%,var(--celeste) 42%,var(--p-cel-d, #6F86A2) 100%)',
} as const

/** Esfera 3D que flota detrás de las tarjetas de vidrio (nunca detrás de texto suelto). */
export function Orb({ at, size, k, delay }: { at: string; size: number; k: keyof typeof ORBES; delay: string }) {
  return <div aria-hidden="true" className="orb" style={s(`${at}; width: ${size}px; height: ${size}px; background: ${ORBES[k]}; box-shadow: 0 30px 60px rgba(var(--p-sombra-rgb, 30,5,8),.35); animation-delay: ${delay}`)} />
}

/** Texto de un título partido en palabras (`span.w`), cada una inclinada por su cuenta (venta-v2.css). Inclinar el
 *  bloque entero corría cada renglón hacia un costado y los títulos de varias líneas quedaban en «escalera»; así todas
 *  las líneas arrancan en el mismo borde. Respeta `*itálica de color*` (estilo `em`) y `**negrita**` del copy, y deja
 *  la puntuación pegada a su palabra. */
export function palabras(text: string, em?: CSSProperties): ReactNode[] {
  const out: ReactNode[] = []
  let k = 0
  for (const p of text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean)) {
    const negrita = p.startsWith('**'), color = !negrita && p.startsWith('*')
    const t = negrita ? p.slice(2, -2) : color ? p.slice(1, -1) : p
    for (const w of t.split(/(\s+)/)) {
      if (!w) continue
      if (/^\s+$/.test(w)) { out.push(' '); continue }
      out.push(<span key={k++} className="w" style={color ? em : undefined}>{negrita ? <strong>{w}</strong> : w}</span>)
    }
  }
  return out
}

/** Título pequeño con la letra del logo: Inter Tight 900 en mayúsculas, inclinado por palabra y con el filtro goo, con
 *  aire entre letras para que el goo no las pegue. `big`: el nombre de un acceso. El tamaño va en venta-v2.css. */
export function Eb({ c, children, style, big }: { c: string; children: ReactNode; style?: CSSProperties; big?: boolean }) {
  return <span className={big ? 'eb eb-lg' : 'eb'} style={{ color: c, ...style }}>{typeof children === 'string' ? palabras(children) : children}</span>
}

/** h2 con la letra de los títulos chicos (Inter Tight 900 en mayúsculas, inclinada por palabra, goo: `.h2g` en
 *  venta-v2.css) y su frase destacada de color (`*…*` en el copy). `size` es el del diseño en serif; esta letra es más
 *  ancha y va al 78 %. Entra subiendo al bajar (RevealObserver): la animación va en el h2 y el filtro en su hijo `.g`,
 *  que queda quieto (así el navegador no recalcula el goo en cada cuadro). */
export function H2({ text, size, em, center, color = 'inherit' }: { text: string; size: string; em: string; center?: boolean; color?: string }) {
  return (
    <h2 className="rv-up h2g" style={s(`margin: 0; ${center ? 'text-align: center; ' : ''}font-family: var(--font-texto); font-weight: 900; text-transform: uppercase; font-size: calc(${size} * .78); line-height: 1.14; letter-spacing: .05em; word-spacing: .14em; color: ${color}`)}>
      <span className="g">{palabras(text, s(`color: ${em}`))}</span>
    </h2>
  )
}

/** El logo «ESTRATEGAS IA» con la letra de los títulos (Inter Tight 900, inclinada por palabra y con goo) y «IA» en
 *  Celeste. Va en el menú y en el pie. */
export function Logo({ nombre }: { nombre?: string }) {
  if (nombre !== undefined) return <Marca nombre={nombre} />
  return <span className="logo notranslate" role="img" aria-label="Estrategas IA"><span className="w">Estrategas</span> <i className="w">IA</i></span>
}

/** La marca de un Estratega en el lugar del logo (/e/[slug] y la vista previa): «Estratega {nombre}» con la misma letra,
 *  el nombre como texto (React lo escapa) y partido en palabras para que un nombre largo baje de renglón en vez de
 *  empujar el botón del menú fuera de la pantalla (venta-v2.css, .logo-e). */
function Marca({ nombre }: { nombre: string }) {
  const ps = nombre.trim().split(/\s+/).filter(Boolean)
  return (
    <span className="logo logo-e notranslate">
      <span className="w">Estratega</span>
      {ps.length > 0 && <> <i>{ps.map((w, k) => <Fragment key={k}>{k > 0 && ' '}<span className="w">{w}</span></Fragment>)}</i></>}
    </span>
  )
}

/** Estrella de cuatro puntas (cinta, «Hechos por ti.»). */
export const STAR = 'M12 1.5c.6 4.9 2.6 7.5 9.5 10.5-6.9 3-8.9 5.6-9.5 10.5-.6-4.9-2.6-7.5-9.5-10.5 6.9-3 8.9-5.6 9.5-10.5z'

export function Play({ size = 22 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" style={{ fill: 'var(--crema)' }} /></svg>
}

/** Visto de línea. */
export function Check({ size, color, width }: { size: number; color: string; width: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ stroke: color }} strokeWidth={width}><path d="M5 12l5 5 9-10" /></svg>
}

/** Visto dentro de un círculo de color (listas). */
export function CheckDot({ size, bg, color, icon }: { size: number; bg: string; color: string; icon: number }) {
  return <span style={s(`flex-shrink: 0; width: ${size}px; height: ${size}px; border-radius: 50%; background: ${bg}; display: flex; align-items: center; justify-content: center`)}><Check size={icon} color={color} width={3} /></span>
}

/** Equis de línea (lo que no). */
export function Cross({ size = 18, color = 'var(--texto-oscuro-3)' }: { size?: number; color?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ stroke: color }} strokeWidth="2.2"><path d="M6 6l12 12M18 6L6 18" /></svg>
}

/** Sello joya «Llega pronto», en Celeste (venta-v2.css, `.sello-cel`). */
export function Pronto({ text, style }: { text: string; style: string }) {
  return <span className="jewel sello-cel" style={s(style)}>{text}</span>
}

/** Video real dentro de su tarjeta (mismo tamaño y borde). Sale sin `src`: VideosDiferidos lo carga cuando se acerca a
 *  la pantalla y lo pausa cuando sale; con «menos movimiento» no arranca solo. `poster` siempre a la vista.
 *  `hls`: un clip de Mux (lista .m3u8 pública): Safari lo reproduce solo; en el resto lo carga hls.js. */
export function Video({ src, poster, label, hls }: { src: string; poster: string; label?: string; hls?: boolean }) {
  return <video className="vid" data-src={src} data-hls={hls ? '1' : undefined} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-label={label} aria-hidden={label ? undefined : true} />
}
