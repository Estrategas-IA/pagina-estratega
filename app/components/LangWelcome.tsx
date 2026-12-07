'use client'
import { useEffect, useId, useRef, useState } from 'react'
import type { Locale } from '@/app/lib/content-shared'
import { reloadPage, writeLocaleCookie } from '@/app/lib/locale'
import { markLangReloading, notifyLangWelcome, preferredLocale } from '@/app/lib/lang-welcome'
import { useLangWelcomePending } from '@/app/lib/use-lang-welcome'
import { ui } from '@/app/lib/ui-i18n'

// Bienvenida de idioma de las páginas de venta: SOLO la montan HomeVenta (/) y SalesPage (/e/[slug]). Es para quien llega
// de un anuncio: tres opciones grandes, cada una en su propio idioma. Nunca en el panel ni en el login (lang-welcome.ts).
//
// - Mismo mecanismo que el selector ES / EN / PT (LangSwitch): writeLocaleCookie + recargar. Elegir el idioma que ya
//   está activo, cerrar con la X, con Escape o tocando afuera guarda el idioma actual: no vuelve a salir.
// - Preselecciona el idioma del navegador (resaltado y con el foco), pero no cambia nada hasta que la persona elige.
// - El servidor no la pinta (no afecta al LCP del hero): se decide en el navegador después de hidratar.
// - El aviso de cookies espera a que se cierre (ConsentBanner con `waitForLang`).
// - Colores fijos de la marca (Guía de marca 2027), no los de la paleta de cada Estratega. Tema: claro, como la página que la
//   monta (VentaV2 pinta siempre fondo crema y no sigue ni el data-theme del sitio ni el del sistema). El oscuro queda listo
//   con `tema="oscuro"` (espresso, celeste y mantequilla) por si la página de venta algún día tiene tema oscuro.
// - Letra: la del logo de la página de venta (Inter Tight 900, ya cargada con next/font en layout.tsx: mayúsculas, inclinada
//   por palabra y con goo) en la marca, el título y «Continuar». Las frases chicas siguen en la letra de texto.
// - «Continuar en {idioma sugerido}» elige la opción preseleccionada en un toque; las tres filas siguen para cambiarla.
const CODES: Locale[] = ['es', 'en', 'pt']

/** Colores: solo los tokens de la marca (app/globals.css). Contraste AA contra el fondo del diálogo, en claro y en oscuro (un test
 *  lo calcula): texto 4.5:1; bordes, anillo de foco y botón 3:1.
 *  Diseño «fichas que saltan» (el branding del panel, la 404 y el login): recuadro Crema con filo y sombra marcada, la placa
 *  Burdeos del logo, «IDIOMA» en el sello Celeste y los tres idiomas como fichas tipo sticker un poco giradas (ES Mantequilla,
 *  EN Celeste, PT Burdeos), cada una con su código grande, su nombre y su frase en su idioma. Las fichas llevan colores fijos
 *  de la marca en los dos temas; el filo y la sombra son Espresso en claro y Crema en oscuro (--lw-edge).
 *  Estados de cada ficha, distintos sin depender solo del color:
 *  - sugerida (data-pre): derecha, levantada, con sombra más larga y el sello «✓ Sugerido» arriba.
 *  - hover y foco: salta (sube y se endereza); con «reducir movimiento», quieta.
 *  - foco (focus-visible): anillo de 3 px separado del filo.
 *  - cargando (aria-busy): un círculo que gira en la esquina (con «reducir movimiento», quieto y punteado). */
export const LW_CSS = `.lw{--lw-bg:var(--crema);--lw-soft:var(--crema-2);--lw-tx:var(--espresso);--lw-mu:var(--texto-claro-2);--lw-ln:var(--texto-claro-2);--lw-sep:var(--borde-claro);--lw-ac:var(--burdeos);--lw-on:var(--burdeos);--lw-on-fg:var(--mantequilla);--lw-ring:var(--burdeos);--lw-edge:var(--espresso);--lw-ease:cubic-bezier(.23,1,.32,1);position:fixed;inset:0;right:auto;width:var(--lw-w,100%);z-index:100;display:grid;place-items:center;padding:24px;background:color-mix(in srgb,var(--espresso) 45%,transparent);-webkit-backdrop-filter:blur(10px) saturate(.9);backdrop-filter:blur(10px) saturate(.9);animation:lw-fade 220ms var(--lw-ease) both;font-family:var(--font-texto)}
.lw[data-tema=oscuro]{--lw-bg:var(--espresso-2);--lw-soft:var(--cacao);--lw-tx:var(--crema);--lw-mu:var(--texto-oscuro-2);--lw-ln:var(--texto-oscuro-3);--lw-sep:var(--borde-oscuro);--lw-ac:var(--celeste);--lw-on:var(--mantequilla);--lw-on-fg:var(--burdeos);--lw-ring:var(--celeste);--lw-edge:var(--crema);background:color-mix(in srgb,var(--espresso-profundo) 62%,transparent)}
.lw-d{position:relative;box-sizing:border-box;width:min(560px,100%);max-height:calc(100dvh - 48px);overflow:auto;overflow-x:hidden;display:flex;flex-direction:column;align-items:center;text-align:center;padding:26px 26px 26px;background:var(--lw-bg);color:var(--lw-tx);border:2px solid var(--lw-edge);border-radius:var(--radio-tarjeta);box-shadow:10px 10px 0 var(--lw-edge);animation:lw-in 320ms var(--lw-ease) both;outline:none}
.lw-top{display:flex;align-items:center;justify-content:space-between;gap:12px;align-self:stretch}
.lw-logo{display:inline-flex;align-items:center;min-width:0;padding:10px 14px 9px;border-radius:12px;background:var(--burdeos);color:var(--mantequilla);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--mantequilla) 10%,transparent);animation:lw-logo 560ms 80ms var(--lw-ease) both}
.lw-wm{font:900 14px/1.1 var(--font-texto);text-transform:uppercase;letter-spacing:.07em;word-spacing:.1em;white-space:nowrap;filter:url(#lw-goo-s)}
.lw-wm em{font-style:normal;color:var(--celeste)}
.lw-w{display:inline-block;transform:skewX(-8deg)}
.lw-x{appearance:none;display:grid;place-items:center;flex:none;width:44px;height:44px;margin:-6px -8px -6px 0;border:0;border-radius:12px;background:transparent;color:var(--lw-mu);cursor:pointer;transition:background-color 160ms ease,color 160ms ease,transform 160ms var(--lw-ease)}
@media (hover:hover){.lw-x:hover{background:var(--lw-soft);color:var(--lw-tx)}}
.lw-x:active{transform:scale(.94)}
.lw-hi{display:inline-flex;align-items:center;gap:8px;margin:22px 0 0;padding:6px 12px 5px;border:2px solid var(--lw-edge);border-radius:999px;font:var(--peso-mono) 11px/1 var(--font-mono);letter-spacing:var(--tracking-mono);text-transform:uppercase;color:var(--lw-tx)}
.lw-hi::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--rubi);animation:lw-rec 1.2s steps(1) infinite}
.lw[data-tema=oscuro] .lw-hi::before{background:var(--celeste)}
.lw-hi b{font-weight:inherit;color:inherit}
.lw-h{margin:16px 0 0;font:900 clamp(28px,4.6vw,36px)/1.1 var(--font-texto);text-transform:uppercase;letter-spacing:.05em;word-spacing:.12em;overflow-wrap:anywhere}
.lw-h>.lw-w{filter:url(#lw-goo-h)}
.lw-h em{display:inline-block;margin-left:.2em;padding:.04em .28em 0;font-style:normal;border-radius:12px;background:var(--celeste);color:var(--burdeos);border:2px solid var(--lw-edge);box-shadow:4px 4px 0 var(--lw-edge);rotate:-2deg}
.lw-sub{margin:10px 0 0;max-width:40ch;font-size:15px;line-height:1.45;color:var(--lw-mu)}
.lw-o{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-self:stretch;margin-top:30px;padding:0 6px 8px 0}
.lw-b{--r:0deg;appearance:none;position:relative;box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:center;gap:6px;width:100%;min-height:168px;margin:0;padding:22px 10px 16px;text-align:center;border:2px solid var(--lw-edge);border-radius:20px;box-shadow:5px 5px 0 var(--lw-edge);font:inherit;cursor:pointer;rotate:var(--r);transition:transform 220ms var(--lw-ease),rotate 220ms var(--lw-ease),box-shadow 220ms var(--lw-ease);animation:lw-ficha 520ms var(--lw-ease) both}
.lw-b[data-code=es]{--r:-5deg;background:var(--mantequilla);color:var(--burdeos);animation-delay:60ms}
.lw-b[data-code=en]{--r:2deg;background:var(--celeste);color:var(--burdeos);animation-delay:120ms}
.lw-b[data-code=pt]{--r:5deg;background:var(--burdeos);color:var(--mantequilla);animation-delay:180ms}
.lw-b[data-pre]{--r:0deg;transform:translateY(-10px);box-shadow:8px 8px 0 var(--lw-edge)}
@media (hover:hover){.lw-b:hover{rotate:0deg;transform:translateY(-14px);box-shadow:9px 9px 0 var(--lw-edge)}}
.lw-b:focus-visible{rotate:0deg;transform:translateY(-14px)}
.lw-b:active{transform:translateY(-4px) scale(.97);box-shadow:3px 3px 0 var(--lw-edge)}
.lw-c{display:block;font:var(--peso-display) 14px var(--font-display);font-size:44px;line-height:1;letter-spacing:.02em;transform:skewX(-8deg);filter:url(#lw-goo-h)}
.lw-n{display:inline-block;font:var(--peso-display) 15px/1.1 var(--font-display);text-transform:uppercase;letter-spacing:var(--tracking-display);transform:skewX(var(--inclinacion-display));filter:url(#lw-goo-s)}
.lw-p{font:italic 400 16px/1.15 var(--font-serif);opacity:1;text-wrap:balance}
.lw-s{position:absolute;top:-14px;left:50%;translate:-50% 0;display:inline-flex;align-items:center;gap:4px;padding:6px 9px 5px;white-space:nowrap;border-radius:999px;background:var(--espresso);color:var(--mantequilla);border:2px solid var(--lw-edge);font:700 10px/1 var(--font-texto);letter-spacing:.1em;text-transform:uppercase}
.lw-b:focus-visible,.lw-x:focus-visible,.lw-go:focus-visible{outline:3px solid var(--lw-ring);outline-offset:4px}
.lw-b[aria-busy=true]{cursor:progress}
.lw-go[aria-busy=true] .lw-go-i{display:none}
.lw-spin{display:none;width:16px;height:16px;box-sizing:border-box;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:lw-rot 700ms linear infinite}
.lw-b .lw-spin{position:absolute;right:10px;bottom:10px}
.lw-b[aria-busy=true] .lw-spin,.lw-go[aria-busy=true] .lw-spin{display:block}
.lw-go{appearance:none;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:54px;margin:22px 0 0;padding:12px 20px;border:2px solid var(--lw-edge);border-radius:var(--radio-boton);background:var(--lw-on);color:var(--lw-on-fg);box-shadow:5px 5px 0 var(--lw-edge);font:900 15px/1.2 var(--font-texto);text-transform:uppercase;letter-spacing:.06em;word-spacing:.1em;text-align:center;cursor:pointer;transition:transform 160ms var(--lw-ease),box-shadow 160ms var(--lw-ease)}
@media (hover:hover){.lw-go:hover{transform:translate(-2px,-2px);box-shadow:7px 7px 0 var(--lw-edge)}}
.lw-go:active{transform:translate(3px,3px);box-shadow:2px 2px 0 var(--lw-edge)}
.lw-go-t{filter:url(#lw-goo-s)}
.lw-go[aria-busy=true]{cursor:progress}
.lw-g{display:none}
@media (max-width:640px){
.lw{place-items:end stretch;padding:0}
.lw-d{width:100%;max-height:calc(100dvh - env(safe-area-inset-top,0px));padding:10px max(16px,env(safe-area-inset-right,0px)) calc(22px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));border-width:2px 0 0;border-radius:26px 26px 0 0;box-shadow:none;animation:lw-up 420ms cubic-bezier(.32,.72,0,1) both}
.lw-g{display:block;width:40px;height:5px;margin:0 auto 12px;border-radius:99px;background:var(--lw-sep)}
.lw-x{width:44px;height:44px}
.lw-hi{margin-top:18px}
.lw-o{gap:10px;margin-top:28px}
.lw-b{min-height:150px;padding:20px 6px 14px;gap:5px;border-radius:16px;box-shadow:4px 4px 0 var(--lw-edge)}
.lw-c{font-size:34px}
.lw-n{font-size:11px;letter-spacing:.04em}
.lw-p{font-size:14px}
.lw-s{font-size:9px;padding:5px 7px 4px;top:-13px}
.lw-go{min-height:52px}
.lw-h{font-size:28px}
}
@keyframes lw-fade{from{opacity:0}}
@keyframes lw-in{from{opacity:0;transform:translateY(10px) scale(.97)}}
@keyframes lw-up{from{transform:translateY(100%)}}
@keyframes lw-logo{from{opacity:0;transform:scale(.86)}}
@keyframes lw-ficha{from{opacity:0;translate:0 22px}}
@keyframes lw-rec{50%{opacity:.25}}
@keyframes lw-rot{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.lw,.lw-d{animation:lw-fade 180ms ease-out both}.lw-logo,.lw-b,.lw-hi::before{animation:none}.lw-b,.lw-x,.lw-go{transition:none}.lw-b:hover,.lw-b:focus-visible,.lw-b:active,.lw-go:hover,.lw-go:active,.lw-x:active{transform:none}.lw-b[data-pre]{transform:translateY(-10px)}.lw-spin{animation:none;border-style:dotted}}`

/** Cada palabra en su caja inclinada (como la letra del logo de la página de venta: inclinar el bloque entero corre cada
 *  renglón y los títulos de dos líneas quedan en escalera). Los espacios quedan como texto, así el título sigue partiendo. */
function palabras(txt: string) {
  return txt.split(/(\s+)/).map((w, i) => (w.trim() ? <span key={i} className="lw-w">{w}</span> : w))
}

/** El «goo» de la letra del logo (redondea las uniones de Inter Tight 900), uno por tamaño como en VentaV2: chico para la
 *  marca y el botón (suave: con más, la barra de la G se cierra y se lee «O»), mediano para el título. */
function Goo() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute' }}>
      <filter id="lw-goo-s" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation=".55" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
      <filter id="lw-goo-h" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation=".9" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
    </svg>
  )
}

const FOCO = 'button:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])'

/** La página de fondo no se desplaza mientras está abierta. Devuelve cómo dejarla como estaba. */
function bloquearScroll(): () => void {
  const s = document.body.style
  const prev = s.overflow
  s.overflow = 'hidden'
  return () => { s.overflow = prev }
}

export function LangWelcome({ locale, tema = 'claro' }: { locale: Locale; tema?: 'claro' | 'oscuro' }) {
  const pending = useLangWelcomePending()
  // Se calcula en el navegador (en el servidor no se pinta nada, así que no hay diferencia al hidratar).
  const [pre] = useState<Locale>(() => (typeof navigator === 'undefined' ? locale : preferredLocale(navigator.languages?.length ? navigator.languages : [navigator.language], locale)))
  const [eligiendo, setEligiendo] = useState<Locale | null>(null)
  const caja = useRef<HTMLDivElement>(null)
  const fondo = useRef<HTMLDivElement>(null)
  const primero = useRef<HTMLButtonElement>(null)
  const antes = useRef<Element | null>(null)
  const tituloId = useId()
  const subId = useId()
  const open = pending || eligiendo !== null
  const t = ui(pre)

  function cerrar() {
    writeLocaleCookie(locale) // queda el idioma actual y se marca como vista
    notifyLangWelcome()
    if (antes.current instanceof HTMLElement) antes.current.focus()
  }

  function elegir(code: Locale) {
    if (eligiendo) return
    if (code === locale) { cerrar(); return }
    setEligiendo(code)
    markLangReloading() // el aviso de cookies espera a la página nueva, ya en el idioma elegido
    writeLocaleCookie(code)
    reloadPage()
  }

  // Al abrir: foco en la opción preseleccionada, la página de fondo no se desplaza, Escape cierra y Tab no sale.
  useEffect(() => {
    if (!open) return
    antes.current = document.activeElement
    primero.current?.focus()
    const soltar = bloquearScroll()
    // Ancho de lo que se ve: si algo de la página se sale por un costado, el teléfono agranda el viewport de diseño y un
    // fijo con inset:0 quedaría cortado a la derecha. Con visualViewport la hoja ocupa justo la pantalla.
    const vv = window.visualViewport
    const ancho = () => { if (vv && fondo.current) fondo.current.style.setProperty('--lw-w', `${vv.width}px`) }
    ancho()
    vv?.addEventListener('resize', ancho)
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') { ev.preventDefault(); cerrar(); return }
      if (ev.key !== 'Tab' || !caja.current) return
      const els = [...caja.current.querySelectorAll<HTMLElement>(FOCO)]
      if (!els.length) return
      const i = els.indexOf(document.activeElement as HTMLElement)
      const next = ev.shiftKey ? (i <= 0 ? els.length - 1 : i - 1) : (i === -1 || i === els.length - 1 ? 0 : i + 1)
      ev.preventDefault()
      els[next].focus()
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); vv?.removeEventListener('resize', ancho); soltar() }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al abrir y cerrar
  }, [open])

  if (!open) return null
  return (
    <>
      <style>{LW_CSS}</style>
      <Goo />
      <div ref={fondo} className="lw" data-tema={tema} data-lang-welcome="" onClick={e => { if (e.target === e.currentTarget) cerrar() }}>
        <div ref={caja} className="lw-d" role="dialog" aria-modal="true" aria-labelledby={tituloId} aria-describedby={subId} lang={pre}>
          <span className="lw-g" aria-hidden="true" />
          <div className="lw-top">
            <span className="lw-logo notranslate" lang="es">
              <span className="lw-wm"><span className="lw-w">Estrategas</span> <em className="lw-w">IA</em></span>
            </span>
            <button type="button" className="lw-x" aria-label={t('lw.close')} onClick={cerrar}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <p className="lw-hi" aria-hidden="true">{t('lw.hi')} · <b>ES</b> · <b>EN</b> · <b>PT</b></p>
          <h2 className="lw-h" id={tituloId}>{palabras(t('lw.title'))}<em>{palabras(t('lw.em'))}</em></h2>
          <p className="lw-sub" id={subId}>{t('lw.sub')}</p>
          <div className="lw-o">
            {CODES.map(code => {
              const o = ui(code)
              return (
                <button
                  key={code} ref={code === pre ? primero : undefined} type="button" className="lw-b" lang={code}
                  data-code={code} data-pre={code === pre ? '' : undefined} aria-busy={eligiendo === code || undefined}
                  onClick={() => elegir(code)}
                >
                  {code === pre && <span className="lw-s"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{o('lw.suggested')}</span>}
                  <span className="lw-c" aria-hidden="true">{code.toUpperCase()}</span>
                  <span className="lw-n">{o('lw.name')}</span>
                  <span className="lw-p">{o('lw.pitch')}</span>
                  <span className="lw-spin" aria-hidden="true" />
                </button>
              )
            })}
          </div>
          <button type="button" className="lw-go" lang={pre} data-continue="" aria-busy={eligiendo !== null && eligiendo === pre ? true : undefined} onClick={() => elegir(pre)}>
            <span className="lw-go-t">{palabras(t('lw.continue'))}</span>
            <svg className="lw-go-i" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            <span className="lw-spin" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  )
}
