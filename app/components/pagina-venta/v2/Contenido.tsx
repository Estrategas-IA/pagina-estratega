import type { CSSProperties } from 'react'
import type { CopyV2 } from './copy-v2'
import { Blob, CheckDot, Cross, Eb, H2, Orb, Play, Pronto, Video, Wall, s } from './ui'
import { Puntos } from './Movimiento'
import { copyLabel, muxStream, type MedioVideo, type ShowcaseItemView } from '@/app/lib/venta-medios-shared'

// Secciones 02 a 08: Cuatro caminos, Qué vas a crear (+ Antes y después), ¿Te ves aquí?, Aquí no persigues clientes,
// Lo que nadie más te da (reventa), Sin editores difíciles y Tu equipo de IA.

const VINO = 'linear-gradient(165deg,var(--p-hero-a, #651219) 0%,var(--burdeos) 45%,var(--p-hondo, #350A0D) 100%)'
/** Fondo Espresso de las secciones oscuras que no son Burdeos (así dos secciones seguidas nunca tienen el mismo rojo y
 *  las tarjetas Burdeos o Rubí nunca quedan sobre Burdeos). */
// Fondos de las secciones claras: en la portada, Mantequilla (venta-v2.css define --v2-claro); en la página de un
// Estratega quedan la Crema de su paleta.
const CLARO = 'var(--v2-claro, var(--crema))'
const CLARO_2 = 'var(--v2-claro-2, var(--crema-2))'
const ESPRESSO = 'linear-gradient(165deg,var(--espresso-2) 0%,var(--espresso) 50%,var(--espresso-profundo) 100%)'
const SECCION = (bg: string, dark: boolean): CSSProperties => s(`position: relative; overflow: hidden; background: ${bg}${dark ? '; color: var(--crema)' : ''}`)
/** Índice de una tarjeta para la entrada escalonada (70 ms × i, hasta 6: venta-v2.css). */
const I = (i: number) => `--i: ${i}; `

/* ── 02 · Cuatro caminos ─────────────────────────────────────────────────────────────────────────────────────────── */

// Los colores van con --cm-* (respaldo: los de siempre). En la portada, venta-v2.css las define en las 2 primeras tarjetas
// (Mantequilla y Celeste, texto Espresso); las de reventa siguen en vino.
const CAMINO = 'border-radius: 30px; padding: 30px; display: flex; flex-direction: column; gap: 14px; color: var(--cm-tx, var(--crema));'
const CAMINO_VINO = `${CAMINO} background: linear-gradient(165deg,var(--p-vivo, #7A1418) 0%,var(--burdeos) 50%,var(--p-hondo, #330A0C) 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 0 0 1px rgba(var(--p-mant-rgb, 245,239,198),.35), 0 30px 60px rgba(0,0,0,.45)`

export function Caminos({ c }: { c: CopyV2 }) {
  const k = c.caminos
  const h = s('font-size: 22px; line-height: 1.25; color: var(--cm-h, var(--crema))'), p = s('font-size: 15px; line-height: 1.55; color: var(--cm-tx, var(--crema))')
  return (
    <section id="caminos" className="dark" style={SECCION(ESPRESSO, true)}>
      <Blob at="right: -240px; top: -280px" size={820} c="rgba(var(--p-cel-rgb, 165,188,214),.10)" d={16} />
      <Blob at="left: -260px; bottom: -320px" size={820} c="rgba(var(--p-vivo-rgb, 122,20,24),.55)" d={18} />
      <Wall />
      <div className="sec-pad gap-big" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 52px')}>
        <div className="cab" style={s('display: flex; flex-direction: column; gap: 18px; max-width: 900px')}>
          <Eb c="var(--celeste)">{k.eb}</Eb>
          <H2 text={k.h2} size="clamp(44px, 5.4vw, 80px)" em="var(--mantequilla)" />
          <span className="m-only m-hint" data-hint="caminos-cards" style={{ color: 'var(--mantequilla)' }}>{k.hint}</span>
          <p className="lead" style={s('margin: 0; font-size: 19px; line-height: 1.6; color: var(--crema)')}>{k.lead}</p>
        </div>
        <div id="caminos-cards" className="m-scroll" style={s('position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px')}>
          <Orb at="top: -102px; right: -102px" size={130} k="mantequilla" delay="0.0s" />
          <Orb at="bottom: -82px; left: -82px" size={110} k="rubi" delay="1.3s" />
          {k.cards.slice(0, 2).map((x, i) => (
            <div key={i} className="glass lift tj rv-up cam-claro" style={s(I(i) + CAMINO)}>
              <span style={s('font-family: var(--font-serif); font-style: italic; font-size: 60px; line-height: .9; color: var(--cm-num, var(--celeste))')}>{`0${i + 1}`}</span>
              <strong style={h}>{x.h}</strong>
              <span style={p}>{x.p}</span>
              <span style={s('align-self: flex-start; font-size: 12px; font-weight: 600; padding: 7px 12px; border-radius: 999px; border: 1px solid var(--cm-tag-b, rgba(var(--p-mant-rgb, 245,239,198),.35)); color: var(--cm-tag, var(--mantequilla))')}>{x.tag}</span>
            </div>
          ))}
          {k.cards.slice(2).map((x, i) => (
            <div key={i} className="lift tj rv-up cam-vino" style={s(I(i + 2) + CAMINO_VINO)}>
              <span className="goldtext num cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 68px; line-height: .85')}>{i ? '50 %' : '100 %'}</span>
              <strong style={h}>{x.h}</strong>
              <span style={p}>{x.p}</span>
              <span className="jewel" style={s('align-self: flex-start; font-size: 12px; font-weight: 700; padding: 7px 12px; border-radius: 999px')}>{x.tag}</span>
            </div>
          ))}
        </div>
        <Puntos para="caminos-cards" n={k.cards.length} label={c.extra.puntos} tono="oscuro" />
      </div>
    </section>
  )
}

/* ── 03 · Qué vas a crear (formatos) + Antes y después ───────────────────────────────────────────────────────────── */

/** Fondo de cada tarjeta de video, por su lugar en la grilla (los 6 de siempre; un 7.º vuelve a empezar). */
const VIDEO_BG = [
  'linear-gradient(160deg,var(--p-esp-l, #5A3A31),var(--espresso-2))',
  'linear-gradient(160deg,var(--p-vivo, #7A1418),var(--p-hondo, #3A0A0D))',
  'linear-gradient(160deg,var(--espresso),var(--cacao))',
  'linear-gradient(160deg,var(--celeste),var(--p-cel-d, #6F86A2))',
  'linear-gradient(160deg,var(--burdeos),var(--espresso))',
  'linear-gradient(160deg,var(--p-cel-d, #6F86A2),var(--cacao))',
]
/** Maqueta de lo que viene: renglones de texto de mentira (sin palabras) sobre la portada borrosa. */
function Maqueta({ claro }: { claro?: boolean }) {
  const c = claro ? 'rgba(var(--p-vino-rgb, 77,14,18),.28)' : 'rgba(var(--p-crema-rgb, 251,247,238),.55)'
  return (
    <span aria-hidden="true" className="maqueta">
      <i style={{ background: c, width: '72%' }} /><i style={{ background: c, width: '52%' }} /><i style={{ background: c, width: '34%' }} />
    </span>
  )
}
const SELLO_CHICO = 'font-size: 11px; font-weight: 700; padding: 5px 10px; border-radius: 999px'
const PLAY_GLASS = (n: number) => s(`width: ${n}px; height: ${n}px; border-radius: 50%; display: flex; align-items: center; justify-content: center`)

/** Medio de una tarjeta del showcase: el clip de Mux (HLS, preview mudo) o la demostración, con la misma carga diferida
 *  de VideosDiferidos; sin medio, la portada borrosa con maqueta, Play de vidrio y «Llega pronto». */
function Clip({ m, label, pronto }: { m: MedioVideo; label?: string; pronto: string }) {
  if (m.kind === 'mux') return <Video src={muxStream(m.playbackId)} poster={m.poster} label={label} hls />
  if (m.kind === 'demo') return <Video src={m.src} poster={m.poster} label={label} />
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- portada borrosa de un video real, solo decorativa */}
      <img className="pronto-img" src={m.poster} alt="" loading="lazy" decoding="async" />
      <Maqueta />
      <span className="glass" style={PLAY_GLASS(56)}><Play /></span>
      <Pronto text={pronto} style={`position: absolute; right: 10px; top: 10px; ${SELLO_CHICO}`} />
    </>
  )
}

/** Imagen real de «Imagen que vende» o de un slide (servida por /api/venta/imagen/…, sin pathname). */
function Foto({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- la sirve la app desde el Blob; next/image no aporta nada aquí
  return <img src={src} alt="" loading="lazy" decoding="async" style={s('position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover')} />
}

/** El showcase (#formatos) sale de la lista del admin «Página de venta» (`m`, ya en orden). Cada tipo conserva su lugar y su
 *  diseño de siempre: la grilla de videos, la fila de «Imagen que vende» y «Carrusel», y el bloque de antes y después. El
 *  orden del admin manda dentro de cada grupo. La etiqueta del admin reemplaza al título del copy; vacía, el del copy. */
export function Formatos({ c, m }: { c: CopyV2; m: ShowcaseItemView[] }) {
  const f = c.formatos, b = c.ba
  const titulo = (it: ShowcaseItemView) => it.label ?? copyLabel(it.copyKey, f, b)
  const videos = m.filter(it => it.kind === 'video')
  // Imagen que vende y Carrusel ya están en la academia: sin fotos en el admin se ve la maqueta, nunca «Llega pronto».
  const piezas = m.filter(it => it.kind === 'image' || it.kind === 'carousel')
  const bas = m.filter(it => it.kind === 'beforeAfter')
  return (
    <section id="formatos" className="claro" style={SECCION(CLARO, false)}>
      <Blob at="left: -260px; top: -200px" size={760} c="rgba(var(--p-mant-rgb, 245,239,198),.85)" d={18} />
      <Blob at="right: -260px; top: 30%" size={760} c="var(--v2-blob, rgba(var(--p-cel-rgb, 165,188,214),.35))" d={22} />
      <Blob at="left: 20%; bottom: -260px" size={700} c="rgba(var(--p-vivo-rgb, 122,20,24),.10)" d={16} />
      <Wall />
      <div className="sec-pad gap-big" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 56px')}>
        <div style={s('display: flex; flex-direction: column; gap: 16px; align-items: center; text-align: center')}>
          <Eb c="var(--burdeos)">{f.eb}</Eb>
          <H2 text={f.h2} size="clamp(44px, 5.4vw, 80px)" em="var(--burdeos)" center />
          <p className="lead" style={s('margin: 0; font-size: 18px; line-height: 1.6; color: var(--espresso)')}>{f.lead}</p>
          <span className="glass-light" style={s('display: inline-flex; align-items: center; gap: 10px; padding: 10px 18px; border-radius: 999px; font-size: 14px; color: var(--burdeos)')}><Pronto text={c.llegaPronto} style="font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px" />{f.pronto}</span>
        </div>
        {videos.length > 0 && (
          <div style={s('display: flex; flex-direction: column; gap: 18px')}>
            <div style={s('display: flex; align-items: center; gap: 14px')}><Eb c="var(--burdeos)">{f.videos}</Eb><span style={s('flex: 1; height: 1px; background: var(--borde-claro)')} /></div>
            <div id="formatos-vids" className="m-scroll m-vids" style={s('display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 18px')}>
              {videos.map((it, i) => {
                const a = it.a ?? { kind: 'pronto' as const, poster: '/plantillas/v/v4.jpg' }
                return (
                  <div key={it.id} className="lift rv-up" style={s(I(i) + 'display: flex; flex-direction: column; gap: 10px')}>
                    <div className={a.kind === 'pronto' ? 'pronto' : undefined} style={s(`position: relative; overflow: hidden; aspect-ratio: 9 / 16; border-radius: 20px; background: ${VIDEO_BG[i % VIDEO_BG.length]}; box-shadow: 0 22px 44px rgba(var(--p-vino-rgb, 77,14,18),.18); display: flex; align-items: center; justify-content: center`)}>
                      <Clip m={a} pronto={c.llegaPronto} />
                    </div>
                    <strong style={s('font-size: 15px; text-align: center')}>{titulo(it)}</strong>
                  </div>
                )
              })}
            </div>
            <Puntos para="formatos-vids" n={videos.length} label={c.extra.puntos} tono="claro" />
            <span className="m-only m-hint" data-hint="formatos-vids">{f.hint}</span>
          </div>
        )}
        {piezas.length > 0 && (
          <div style={s('display: flex; flex-wrap: wrap; gap: 22px; align-items: stretch')}>
            {piezas.map((it, k) => it.kind === 'image' ? (
              <div key={it.id} className="glass-light glow-border lift tj rv-up" style={s(`${k ? I(k) : ''}flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 16px; border-radius: 32px; padding: 28px`)}>
                <div style={s('display: flex; align-items: center; justify-content: space-between; gap: 14px')}><Eb c="var(--burdeos)">{titulo(it)}</Eb></div>
                <div style={s('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px')}>
                  {it.images[0]
                    ? <div style={s('position: relative; overflow: hidden; aspect-ratio: 4 / 5; border-radius: 18px; background: linear-gradient(160deg,var(--mantequilla),var(--p-mant-d, #E6D99B))')}><Foto src={it.images[0].src} /></div>
                    : <div className="pronto" style={s('position: relative; overflow: hidden; aspect-ratio: 4 / 5; border-radius: 18px; background: linear-gradient(160deg,var(--mantequilla),var(--p-mant-d, #E6D99B)); display: flex; align-items: flex-end; padding: 12px; box-sizing: border-box; font-size: 11px; color: var(--cacao)')}><Icono claro /><Maqueta claro /></div>}
                  {it.images[1]
                    ? <div style={s('position: relative; overflow: hidden; aspect-ratio: 4 / 5; border-radius: 18px; background: linear-gradient(160deg,var(--burdeos),var(--espresso))')}><Foto src={it.images[1].src} /></div>
                    : <div className="pronto" style={s('position: relative; overflow: hidden; aspect-ratio: 4 / 5; border-radius: 18px; background: linear-gradient(160deg,var(--burdeos),var(--espresso)); display: flex; align-items: flex-end; padding: 12px; box-sizing: border-box; font-size: 11px; color: var(--crema)')}><Icono /><Maqueta /></div>}
                </div>
                {it.copyKey === 'imagen' && <span style={s('font-size: 15px; line-height: 1.55; color: var(--cacao)')}>{f.imagenP}</span>}
              </div>
            ) : (
              <div key={it.id} className="lift tj rv-up" style={s(`--i: ${k}; flex: 1 1 460px; min-width: 0; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 16px; background: ${VINO}; color: var(--crema); border-radius: 32px; padding: 28px; box-shadow: 0 30px 60px rgba(var(--p-esp-rgb, 35,24,21),.3)`)}>
                <Blob at="right: -120px; top: -160px" size={460} c="rgba(var(--p-cel-rgb, 165,188,214),.30)" d={16} />
                <div style={s('position: relative; display: flex; align-items: center; justify-content: space-between; gap: 14px')}><Eb c="var(--celeste)">{titulo(it)}</Eb></div>
                {it.images.length > 0 ? (
                  <div style={s('position: relative; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none')}>
                    {it.images.map((im, i) => (
                      <div key={im.src} style={s('position: relative; overflow: hidden; flex: 0 0 46%; aspect-ratio: 1; border-radius: 18px; background: var(--espresso); scroll-snap-align: start')}>
                        <Foto src={im.src} />
                        <span style={s('position: absolute; left: 14px; top: 10px; font-family: var(--font-serif); font-style: italic; font-size: 30px; color: var(--crema); text-shadow: 0 2px 12px rgba(0,0,0,.45)')}>{`${i + 1}/${it.images.length}`}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={s('position: relative; display: flex; gap: 12px; overflow: hidden')}>
                    {[['linear-gradient(160deg,var(--p-vivo, #7A1418),var(--p-hondo, #3A0A0D))', 'var(--mantequilla)'], ['linear-gradient(160deg,var(--celeste),var(--p-cel-d, #6F86A2))', 'var(--espresso)'], ['linear-gradient(160deg,var(--mantequilla),var(--p-mant-d, #E6D99B))', 'var(--burdeos)']].map(([bg, color], i) => (
                      <div key={i} className="pronto" style={s(`position: relative; overflow: hidden; flex: 0 0 46%; aspect-ratio: 1; border-radius: 18px; background: ${bg}; display: flex; flex-direction: column; justify-content: space-between; padding: 14px; box-sizing: border-box`)}>
                        <span style={s(`font-family: var(--font-serif); font-style: italic; font-size: 30px; color: ${color}`)}>{`${i + 1}/5`}</span>
                        <Maqueta claro={i > 0} />
                      </div>
                    ))}
                  </div>
                )}
                {it.copyKey === 'carrusel' && <span style={s('position: relative; font-size: 15px; line-height: 1.55; color: var(--crema)')}>{f.carruselP}</span>}
              </div>
            ))}
          </div>
        )}
        {bas.map(it => (
          <div key={it.id} className="caja-ba" style={s(`position: relative; overflow: hidden; border-radius: 40px; background: ${VINO}; color: var(--crema); padding: 48px 32px; display: flex; flex-direction: column; align-items: center; gap: 32px; box-shadow: 0 40px 80px rgba(var(--p-esp-rgb, 35,24,21),.3)`)}>
            <Blob at="left: -200px; top: -220px" size={640} c="rgba(var(--p-vivo-rgb, 122,20,24),.92)" d={16} />
            <Blob at="right: -200px; bottom: -260px" size={640} c="rgba(var(--p-cel-rgb, 165,188,214),.30)" d={20} />
            <div style={s('position: relative; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center')}>
              <Eb c="var(--celeste)">{b.eb}</Eb>
              <H2 text={titulo(it)} size="clamp(38px, 4.4vw, 60px)" em="var(--celeste)" center />
            </div>
            <div className="m-ba" style={s('position: relative; display: flex; gap: 28px; align-items: center; justify-content: center; flex-wrap: wrap')}>
              <div className="rv-left" style={s('display: flex; flex-direction: column; gap: 14px; align-items: center')}>
                <div className={it.a?.kind === 'pronto' ? 'pronto' : undefined} style={s(`position: relative;${it.a?.kind === 'pronto' ? ' overflow: hidden;' : ''} width: 250px; aspect-ratio: 9 / 16; border-radius: 28px; background: linear-gradient(160deg,#5C5450,#2E2A28); filter: saturate(.4); box-shadow: 0 24px 50px rgba(0,0,0,.45); display: flex; align-items: center; justify-content: center`)}>
                  {it.a && <Clip m={it.a} label={b.antesAria} pronto={c.llegaPronto} />}
                </div>
                <span style={s('font-size: 13px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--texto-oscuro-3)')}>{b.antes}</span>
                <span style={s('font-size: 14px; line-height: 1.5; color: var(--texto-oscuro-3); max-width: 250px; text-align: center')}>{b.antesP}</span>
              </div>
              <span className="jewel" aria-hidden="true" style={s('width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--font-serif); font-size: 34px')}>→</span>
              <div className="rv-right" style={s('display: flex; flex-direction: column; gap: 14px; align-items: center')}>
                <div className={`float${it.b?.kind === 'pronto' ? ' pronto' : ''}`} style={s(`position: relative;${it.b?.kind === 'pronto' ? ' overflow: hidden;' : ''} width: 280px; aspect-ratio: 9 / 16; border-radius: 30px; background: linear-gradient(160deg,var(--p-vivo, #7A1418),var(--p-hondo, #3A0A0D)); box-shadow: 0 0 0 2px var(--mantequilla), 0 0 60px rgba(var(--p-mant-rgb, 245,239,198),.25), 0 30px 60px rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center`)}>
                  {it.b && <Clip m={it.b} label={b.despuesAria} pronto={c.llegaPronto} />}
                  <span className="jewel" style={s('position: absolute; left: 14px; top: 16px; font-size: 12px; font-weight: 700; padding: 7px 12px; border-radius: 999px')}>{b.metodo}</span>
                </div>
                <span style={s('font-size: 13px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: var(--mantequilla)')}>{b.despues}</span>
                <span style={s('font-size: 14px; line-height: 1.5; color: var(--crema); max-width: 280px; text-align: center')}>{b.despuesP}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Ícono de imagen de las maquetas «Llega pronto». */
function Icono({ claro }: { claro?: boolean }) {
  return <svg aria-hidden="true" className="maq-ico" width="34" height="34" viewBox="0 0 24 24" fill="none" style={{ stroke: claro ? 'var(--burdeos)' : 'var(--mantequilla)' }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></svg>
}

/* ── 04 · ¿Te ves aquí? ──────────────────────────────────────────────────────────────────────────────────────────── */

export function ParaTi({ c }: { c: CopyV2 }) {
  const t = c.paraTi
  return (
    <section id="para-ti" className="dark" style={SECCION(ESPRESSO, true)}>
      <Blob at="left: -220px; top: -160px" size={760} c="rgba(var(--p-vivo-rgb, 122,20,24),.45)" d={16} />
      <Blob at="right: -220px; bottom: -220px" size={760} c="rgba(var(--p-cel-rgb, 165,188,214),.10)" d={20} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 110px 28px; display: flex; flex-direction: column; gap: 40px')}>
        <div className="cab" style={s('display: flex; flex-direction: column; gap: 14px; align-items: center; text-align: center')}>
          <Eb c="var(--celeste)">{t.eb}</Eb>
          <H2 text={t.h2} size="clamp(42px, 4.8vw, 66px)" em="var(--mantequilla)" center />
        </div>
        <div id="para-ti-cards" className="grid-ti m-scroll" style={s('position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px')}>
          {t.items.map((x, i) => (
            <div key={i} className="glass lift tj rv-up" style={s(I(i) + 'border-radius: 26px; padding: 26px; display: flex; gap: 14px; align-items: flex-start')}>
              {/* En la portada las tarjetas son de color (venta-v2.css define las --tj-*); con una paleta, vidrio y texto Crema. */}
              <CheckDot size={30} bg="var(--tj-dot, var(--mantequilla))" color="var(--tj-dot-fg, var(--burdeos))" icon={15} />
              <span style={s('display: flex; flex-direction: column; gap: 4px')}><strong style={s('font-size: 17px; color: var(--tj-h, var(--crema))')}>{x.h}</strong><span style={s('font-size: 15px; line-height: 1.5; color: var(--tj-tx, var(--crema))')}>{x.p}</span></span>
            </div>
          ))}
        </div>
        <Puntos para="para-ti-cards" n={t.items.length} label={c.extra.puntos} tono="oscuro" />
      </div>
    </section>
  )
}

/* ── 05 · Aquí no persigues clientes ─────────────────────────────────────────────────────────────────────────────── */

const TACHADO = (deco: string, color: string) => s(`padding: 12px 20px; border-radius: 999px; font-size: 16px; color: ${color}; text-decoration: line-through; text-decoration-color: ${deco}; text-decoration-thickness: 2px`)

/** Los stickers SVG de los 3 pasos: celular con play, página web y sello con visto. */
const STICKERS = [
  <svg key="1" aria-hidden="true" width="92" height="92" viewBox="0 0 100 100" style={s('transform: rotate(-8deg)')}><rect x="18" y="8" width="64" height="84" rx="14" style={{ fill: 'var(--crema)' }} stroke="#FFFFFF" strokeWidth="6" /><rect x="26" y="18" width="48" height="56" rx="8" fill="var(--p-vivo, #7A1418)" /><path d="M44 36l14 10-14 10z" style={{ fill: 'var(--mantequilla)' }} /><circle cx="50" cy="82" r="3.5" style={{ fill: 'var(--burdeos)' }} /></svg>,
  <svg key="2" aria-hidden="true" width="92" height="92" viewBox="0 0 100 100" style={s('transform: rotate(6deg)')}><rect x="8" y="16" width="84" height="68" rx="12" style={{ fill: 'var(--celeste)' }} stroke="#FFFFFF" strokeWidth="6" /><rect x="8" y="16" width="84" height="16" rx="10" style={{ fill: 'var(--burdeos)' }} /><circle cx="18" cy="24" r="3" style={{ fill: 'var(--mantequilla)' }} /><circle cx="27" cy="24" r="3" style={{ fill: 'var(--mantequilla)' }} /><rect x="20" y="42" width="40" height="7" rx="3.5" style={{ fill: 'var(--crema)' }} /><rect x="20" y="55" width="28" height="7" rx="3.5" style={{ fill: 'var(--crema)' }} /><rect x="56" y="62" width="26" height="12" rx="6" style={{ fill: 'var(--mantequilla)' }} /></svg>,
  <svg key="3" aria-hidden="true" width="92" height="92" viewBox="0 0 100 100" style={s('transform: rotate(-5deg)')}><circle cx="50" cy="50" r="40" style={{ fill: 'var(--mantequilla)' }} stroke="#FFFFFF" strokeWidth="6" /><circle cx="50" cy="50" r="28" fill="none" stroke="var(--p-mant-d, #CDBB7A)" strokeWidth="3" /><path d="M34 51l11 11 21-23" fill="none" style={{ stroke: 'var(--burdeos)' }} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></svg>,
]

export function SinPerseguir({ c }: { c: CopyV2 }) {
  const t = c.perseguir
  return (
    <section id="sin-perseguir" className="claro" style={SECCION(CLARO, false)}>
      <Blob at="left: -240px; top: -260px" size={860} c="rgba(var(--p-vivo-rgb, 122,20,24),.08)" d={16} />
      <Blob at="right: -260px; bottom: -300px" size={880} c="rgba(var(--p-cel-rgb, 165,188,214),.15)" d={20} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 48px')}>
        <div className="cab" style={s('display: flex; flex-direction: column; gap: 18px; max-width: 900px')}>
          <Eb c="var(--burdeos)">{t.eb}</Eb>
          <H2 text={t.h2} size="clamp(44px, 5.4vw, 80px)" em="var(--burdeos)" color="var(--espresso)" />
          <p className="lead" style={s('margin: 0; font-size: 19px; line-height: 1.6; color: var(--espresso)')}>{t.lead}</p>
        </div>
        <div style={s('position: relative; display: flex; flex-direction: column; gap: 18px')}>
          <div style={s('display: flex; align-items: center; gap: 14px; flex-wrap: wrap')}>
            <Eb c="var(--burdeos)">{t.olvida}</Eb>
            {t.tachados.map(x => <span key={x} className="glass-light" style={TACHADO('var(--burdeos)', 'var(--cacao)')}>{x}</span>)}
          </div>
          {/* La caja Burdeos sólida con filo Mantequilla sobre la sección clara; adentro, las 1-2-3 en vidrio claro unidas por
              una línea Mantequilla que se dibuja al entrar. */}
          <div className="caja-123 tj rv-up" style={s('position: relative; overflow: hidden; border-radius: 36px; padding: 34px; display: flex; flex-direction: column; gap: 28px; background: var(--burdeos); color: var(--crema); box-shadow: 0 0 0 1px var(--mantequilla), 0 30px 60px rgba(var(--p-vino-rgb, 77,14,18),.28)')}>
            <div style={s('position: relative; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap')}>
              <Eb c="var(--mantequilla)">{t.panel}</Eb>
              <span className="jewel" style={s('font-size: 15px; font-weight: 800; padding: 10px 18px; border-radius: 999px; transform: rotate(3deg)')}>{t.sticker}</span>
            </div>
            <div className="pasos-123" style={s('position: relative; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px')}>
              <span aria-hidden="true" className="trazo linea-123" />
              {t.pasos.map((x, i) => (
                <div key={i} className="vidrio lift tj rv-up paso" style={s(I(i) + 'border-radius: 30px; padding: 26px 26px 28px; display: flex; flex-direction: column; gap: 8px; overflow: visible')}>
                  <div style={s('display: flex; justify-content: space-between; align-items: flex-start')}>
                    <span style={s('font-family: var(--font-serif); font-style: italic; font-size: 64px; line-height: .9; color: var(--ps-num, var(--mantequilla))')}>{i + 1}</span>
                    <span className="float" style={s('--r: 0deg; margin-top: -40px; margin-right: -14px; filter: drop-shadow(0 14px 22px rgba(var(--p-sombra-rgb, 30,5,8),.45))')}>{STICKERS[i]}</span>
                  </div>
                  {/* En la portada los 3 pasos son de color (venta-v2.css define las --ps-*); con una paleta, vidrio y texto Crema. */}
                  <strong style={s('font-size: 21px; color: var(--ps-h, var(--crema))')}>{x.h}</strong><span style={s('font-size: 16px; line-height: 1.55; color: var(--ps-tx, var(--crema))')}>{x.p}</span>
                </div>
              ))}
            </div>
            <span style={s('position: relative; font-size: 17px; line-height: 1.6; color: var(--crema)')}>{t.cierre}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── 06 · Lo que nadie más te da (reventa) ───────────────────────────────────────────────────────────────────────── */

const MONO = "ui-monospace, 'DejaVu Sans Mono', monospace"

export function Sistema({ c }: { c: CopyV2 }) {
  const t = c.sistema
  return (
    <section id="sistema" className="dark" style={SECCION(ESPRESSO, true)}>
      <Blob at="left: -260px; top: -260px" size={900} c="rgba(var(--p-vivo-rgb, 122,20,24),.50)" d={16} />
      <Blob at="right: -260px; bottom: -320px" size={900} c="rgba(var(--p-cel-rgb, 165,188,214),.08)" d={20} />
      <Wall />
      <div className="sec-pad gap-big" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-wrap: wrap; gap: 56px; align-items: flex-start')}>
        <div className="cab" style={s('flex: 1 1 440px; min-width: 0; display: flex; flex-direction: column; gap: 22px; position: sticky; top: 40px')}>
          <Eb c="var(--celeste)">{t.eb}</Eb>
          <H2 text={t.h2} size="clamp(42px, 4.8vw, 70px)" em="var(--celeste)" />
          <p className="lead" style={s('margin: 0; font-size: 18px; line-height: 1.65; color: var(--crema)')}>{t.lead}</p>
          <div style={s('display: flex; flex-direction: column; gap: 12px; margin-top: 6px')}>
            <div className="glass sis-fila" style={s('display: flex; gap: 14px; align-items: center; padding: 16px 20px; border-radius: 20px; color: var(--sf-tx, var(--texto-oscuro-3)); font-size: 15px')}><Cross color="var(--sf-tx, var(--texto-oscuro-3))" />{t.tipica}</div>
            <div className="glass sis-fila" style={s('display: flex; gap: 14px; align-items: center; padding: 16px 20px; border-radius: 20px; font-size: 15px')}><CheckDot size={24} bg="var(--sf-dot, var(--mantequilla))" color="var(--sf-dot-fg, var(--burdeos))" icon={12} />{t.nuestra}</div>
          </div>
          <div className="cifras" style={s('position: relative; display: flex; gap: 14px; flex-wrap: wrap; margin-top: 8px')}>
            <Orb at="top: -42px; right: -42px" size={70} k="celeste" delay="1.3s" />
            {[['100 %', t.c100], ['50 %', t.c50]].map(([n, p]) => (
              <div key={n} className="glass sis-cifra" style={s('flex: 1 1 160px; border-radius: 22px; padding: 18px 20px; display: flex; flex-direction: column; gap: 2px')}>
                <span className="goldtext num cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 42px; line-height: 1')}>{n}</span>
                <span style={s('font-size: 14px; line-height: 1.45; color: var(--sc-tx, var(--crema))')}>{p}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={s('flex: 1 1 520px; min-width: 0; display: flex; flex-direction: column')}>
          <Eb c="var(--mantequilla)">{t.ruta}</Eb>
          {/* La ruta: una línea vertical detrás de los números que se llena al bajar (RutaProgreso). */}
          <div className="ruta" style={s('position: relative')}>
          <span aria-hidden="true" className="ruta-linea"><span className="ruta-fill" /></span>
          {t.pasos.map((x, i) => (
            <div key={i} style={s('display: flex; gap: 20px; align-items: flex-start; padding: 22px 0; border-bottom: 1px solid rgba(var(--p-mant-rgb, 245,239,198),.14)')}>
              <span style={s('position: relative; z-index: 1; flex-shrink: 0; width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--font-serif); font-size: 22px; background: var(--mantequilla); color: var(--burdeos); box-shadow: 0 0 0 7px rgba(var(--p-mant-rgb, 245,239,198),.12)')}>{i + 1}</span>
              <span style={s('display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 0')}>
                <strong style={s('font-size: 19px')}>{x.h}</strong>
                <span style={s('font-size: 15px; line-height: 1.55; color: var(--crema)')}>{x.p}</span>
                <span className="glass sis-orden" style={s(`align-self: flex-start; margin-top: 4px; font-family: ${MONO}; font-size: 13px; line-height: 1.5; padding: 9px 14px; border-radius: 14px; color: var(--so-tx, var(--crema))`)}>{x.orden}</span>
              </span>
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── 07 · Sin editores difíciles ─────────────────────────────────────────────────────────────────────────────────── */

const LI = (color: string) => s(`display: flex; gap: 12px; align-items: flex-start; font-size: 16px; line-height: 1.5; color: ${color}`)
const UL = s('margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 14px')

/** La orden a Ariel con el [estilo de la marca] en Celeste, como en el HTML (el corchete es parte del ejemplo). */
function conCorchetes(text: string) {
  return text.split(/(\[[^\]]+\])/).filter(Boolean).map((p, i) => (p.startsWith('[') ? <span key={i} style={{ color: 'var(--celeste)' }}>{p}</span> : p))
}

export function SinEditores({ c }: { c: CopyV2 }) {
  const t = c.editores
  return (
    <section id="sin-editores" className="claro" style={SECCION(CLARO_2, false)}>
      <Blob at="left: -240px; top: -260px" size={860} c="rgba(var(--p-vivo-rgb, 122,20,24),.12)" d={18} />
      <Blob at="right: -260px; bottom: -320px" size={900} c="rgba(var(--p-cel-rgb, 165,188,214),.35)" d={16} />
      <Wall />
      <div className="sec-pad" style={s('position: relative; max-width: 1240px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 48px')}>
        <div className="cab" style={s('display: flex; flex-direction: column; gap: 18px; align-items: center; text-align: center')}>
          <Eb c="var(--burdeos)">{t.eb}</Eb>
          <H2 text={t.h2} size="clamp(44px, 5.4vw, 80px)" em="var(--burdeos)" color="var(--espresso)" center />
          <p className="lead" style={s('margin: 0; font-size: 19px; line-height: 1.6; color: var(--espresso)')}>{t.lead}</p>
        </div>
        <div style={s('display: flex; gap: 12px; flex-wrap: wrap; justify-content: center')}>
          {t.tachados.map(x => <span key={x} className="glass-light" style={TACHADO('var(--burdeos)', 'var(--cacao)')}>{x}</span>)}
        </div>
        <div style={s('position: relative; display: flex; flex-wrap: wrap; gap: 18px; align-items: stretch')}>
          <Orb at="bottom: -102px; left: -102px" size={130} k="mantequilla" delay="0.0s" />
          <Orb at="top: -72px; right: -72px" size={100} k="rubi" delay="1.3s" />
          <div className="glass-light glow-border tj rv-up" style={s('flex: 1 1 420px; min-width: 0; border-radius: 32px; padding: 36px; display: flex; flex-direction: column; gap: 18px')}>
            <Eb c="var(--cacao)">{t.dificil}</Eb>
            <ul style={UL}>{t.dificilItems.map(x => <li key={x} style={LI('var(--cacao)')}><span style={s('flex-shrink: 0; margin-top: 2px')}><Cross color="var(--cacao)" /></span><span>{x}</span></li>)}</ul>
          </div>
          <div className="lift tj rv-up" style={s('--i: 1; flex: 1 1 420px; min-width: 0; border-radius: 32px; padding: 36px; display: flex; flex-direction: column; gap: 18px; background: linear-gradient(165deg,var(--p-vivo, #7A1418) 0%,var(--burdeos) 50%,var(--p-hondo, #330A0C) 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 0 0 1px rgba(var(--p-mant-rgb, 245,239,198),.3), 0 30px 60px rgba(0,0,0,.45)')}>
            <Eb c="var(--mantequilla)">{t.con}</Eb>
            <ul style={UL}>{t.conItems.map(x => <li key={x} style={LI('var(--crema)')}><span style={s('flex-shrink: 0; margin-top: 2px')}><CheckDot size={22} bg="var(--mantequilla)" color="var(--burdeos)" icon={11} /></span><span>{x}</span></li>)}</ul>
            <div className="glass" style={s(`margin-top: 6px; border-radius: 18px; padding: 14px 18px; font-family: ${MONO}; font-size: 14px; line-height: 1.6; color: var(--crema)`)}>{conCorchetes(t.orden)}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ── 08 · Tu equipo de IA ────────────────────────────────────────────────────────────────────────────────────────── */

/** Ícono de cada agente (de línea) y su desfase de flotación, latido y balanceo (los del HTML). */
const AGENTES = [
  { delay: '0.0s', pulse: '0.0s', ico: '0.0s', mt: '', svg: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></> },
  { delay: '0.7s', pulse: '0.4s', ico: '0.3s', mt: ' margin-top: 36px', svg: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></> },
  { delay: '1.4s', pulse: '0.8s', ico: '0.6s', mt: '', svg: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9l5 3-5 3z" /></> },
  { delay: '2.0999999999999996s', pulse: '1.2000000000000002s', ico: '0.8999999999999999s', mt: ' margin-top: 36px', svg: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.5 8.5L20 20M8.5 15.5L20 4" /></> },
  { delay: '2.8s', pulse: '1.6s', ico: '1.2s', mt: '', svg: <><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></> },
]
const AGENTE = 'flex: 1 1 0; min-width: 170px; border-radius: 28px; padding: 24px; display: flex; flex-direction: column; gap: 12px;'

export function Equipo({ c }: { c: CopyV2 }) {
  const t = c.equipo
  return (
    <section id="equipo" className="claro" style={SECCION('var(--celeste)', false)}>
      <Blob at="left: -200px; top: -240px" size={760} c="rgba(var(--p-crema-rgb, 251,247,238),.75)" d={16} />
      <Blob at="right: -220px; bottom: -300px" size={820} c="rgba(var(--p-vivo-rgb, 122,20,24),.15)" d={20} />
      <div className="sec-pad" style={s('position: relative; max-width: 1280px; margin: 0 auto; padding: 120px 28px; display: flex; flex-direction: column; gap: 48px')}>
        <div style={s('display: flex; flex-wrap: wrap; gap: 32px; justify-content: space-between; align-items: flex-end')}>
          <div className="cab" style={s('flex: 1 1 560px; display: flex; flex-direction: column; gap: 16px')}>
            <Eb c="var(--burdeos)">{t.eb}</Eb>
            <H2 text={t.h2} size="clamp(44px, 5.2vw, 76px)" em="var(--burdeos)" color="var(--espresso)" />
            <span className="m-only m-hint" data-hint="equipo-cards" style={{ color: 'var(--burdeos)' }}>{t.hint}</span>
            <p className="lead" style={s('margin: 0; font-size: 18px; line-height: 1.6; color: var(--espresso)')}>{t.lead}</p>
          </div>
          <div className="glass-light" style={s('flex: 0 1 300px; border-radius: 26px; padding: 22px 24px; display: flex; flex-direction: column; gap: 4px')}>
            <span style={s('font-size: 13px; color: var(--cacao)')}>{t.dato}</span>
            <span className="num cifra" style={s('font-family: var(--font-display); font-weight: var(--peso-display); letter-spacing: var(--tracking-display-xl); font-size: 46px; line-height: 1; color: var(--burdeos)')}>~30 <span style={s('font-family: var(--font-serif); font-weight: var(--peso-serif); font-style: italic; letter-spacing: 0; font-size: 40px')}>{t.min}</span></span>
            <span style={s('font-size: 13px; line-height: 1.5; color: var(--cacao)')}>{t.datoP}</span>
          </div>
        </div>
        <div id="equipo-cards" className="m-scroll m-agents" style={s('display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-start')}>
          {t.agentes.map((x, i) => {
            const a = AGENTES[i], dani = i === 4
            return [
              i > 0 && <div key={`f${i}`} aria-hidden="true" className="flow" style={s('flex: 0 0 22px; align-self: center; height: 3px; border-radius: 3px')} />,
              <div key={x.n} className={dani ? 'agent lift dani rv-up' : 'agent glass-light glow-border lift rv-up'} style={s(I(i) + (dani
                ? `animation-delay: ${a.delay}; ${AGENTE} background: linear-gradient(165deg,var(--p-vivo, #7A1418) 0%,var(--burdeos) 55%,var(--p-hondo, #330A0C) 100%); color: var(--crema); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 0 0 1px rgba(var(--p-mant-rgb, 245,239,198),.35), 0 26px 50px rgba(var(--p-vino-rgb, 77,14,18),.35);`
                : `animation-delay: ${a.delay}; ${AGENTE} color: var(--espresso);${a.mt}`))}>
                <span style={s('display: flex; justify-content: space-between; align-items: center')}>
                  <span className="pulse" style={s(`width: 54px; height: 54px; border-radius: 50%; background: ${dani ? 'var(--mantequilla)' : 'var(--burdeos)'}; color: ${dani ? 'var(--burdeos)' : 'var(--mantequilla)'}; display: flex; align-items: center; justify-content: center; font-family: var(--font-serif); font-size: 26px; animation-delay: ${a.pulse}`)}>{x.n[0]}</span>
                  <span className="ico" style={s(`animation-delay: ${a.ico}; width: 44px; height: 44px; border-radius: 14px; background: ${dani ? 'rgba(var(--p-crema-rgb, 251,247,238),.12)' : 'rgba(var(--p-vino-rgb, 77,14,18),.07)'}; display: flex; align-items: center; justify-content: center`)}>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ stroke: dani ? 'var(--mantequilla)' : 'var(--burdeos)' }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{a.svg}</svg>
                  </span>
                </span>
                <span style={s('display: flex; flex-direction: column; gap: 2px')}><strong style={s('font-size: 21px')}>{x.n}</strong><span style={s(`font-family: var(--font-serif); font-style: italic; font-size: 20px; color: ${dani ? 'var(--celeste)' : 'var(--burdeos)'}`)}>{x.rol}</span></span>
                <span style={s(`font-size: 14px; line-height: 1.55; color: ${dani ? 'var(--crema)' : 'var(--cacao)'}`)}>{x.p}</span>
                <span style={s(`margin-top: auto; font-family: ${MONO}; font-size: 12px; line-height: 1.5; padding: 10px 12px; border-radius: 14px; background: ${dani ? 'rgba(var(--p-crema-rgb, 251,247,238),.1)' : 'rgba(var(--p-vino-rgb, 77,14,18),.06)'}; color: ${dani ? 'var(--crema)' : 'var(--cacao)'}`)}>{x.orden}</span>
                {dani && <span className="jewel" style={s('align-self: flex-start; font-size: 12px; font-weight: 700; padding: 6px 12px; border-radius: 999px')}>{t.tag}</span>}
              </div>,
            ]
          })}
        </div>
        <Puntos para="equipo-cards" n={t.agentes.length} label={c.extra.puntos} tono="claro" />
      </div>
    </section>
  )
}
