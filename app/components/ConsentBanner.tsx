'use client'
import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { CONSENT_LIFT_VAR, CONSENT_OPEN_ATTR, CONSENT_OPEN_EVENT, writeConsent, type Consent } from '@/app/lib/consent'
import { useConsent } from '@/app/lib/use-consent'
import { useLangWelcomePending } from '@/app/lib/use-lang-welcome'
import { ui } from '@/app/lib/ui-i18n'
import { legalPdfHref } from '@/app/lib/legal-links'
import type { Locale } from '@/app/lib/content-shared'

// Aviso de cookies de las páginas de venta: SOLO lo montan HomeVenta (/) y SalesPage (/e/[slug]). Nunca el panel, el
// admin, /v, /legal ni /c. No carga nada de Meta: solo guarda la decisión (app/lib/consent.ts); el futuro MetaPixel la lee.
//
// - Sale mientras no haya decisión. «Aceptar» y «Rechazar» tienen el mismo estilo y tamaño; no hay botón de cerrar
//   ni texto que empuje a aceptar. Sin JS (o en el servidor) no sale y no se carga nada.
// - No es un modal: no bloquea la página ni roba el foco. En el teléfono va abajo, compacto. Mientras está visible publica
//   su alto en CONSENT_LIFT_VAR y el LangSwitch (que lo vigila) sube por encima. Mientras está abierto agrega al final de la
//   página un espacio de ese mismo alto (`.ck-sp`), así el pie («Preferencias de cookies» incluido) se puede ver y tocar
//   entero al bajar del todo; cerrado, el espacio se va y no queda nada vacío.
// - «Preferencias de cookies» (el botón del pie, `data-consent-open`) lo vuelve a abrir con la decisión actual.
// - Colores de la paleta de la página (variables de la plantilla; si faltan, los de la marca): claro con el sistema en
//   claro, tinta con el sistema en oscuro. El espacio de abajo toma el color del pie.

const CSS = `.ck{position:fixed;z-index:90;right:16px;bottom:16px;box-sizing:border-box;width:min(400px,calc(100% - 32px));padding:18px 18px 16px;display:flex;flex-direction:column;gap:10px;background:var(--card,var(--blanco));color:var(--ink,var(--espresso));border:1px solid var(--border,var(--borde-claro));border-radius:var(--radio-tarjeta);box-shadow:0 18px 50px -18px color-mix(in srgb,var(--ink,var(--espresso)) 45%,transparent);font-family:var(--f1),system-ui,sans-serif;transition:opacity 240ms cubic-bezier(.23,1,.32,1),transform 240ms cubic-bezier(.23,1,.32,1)}
@starting-style{.ck{opacity:0;transform:translateY(8px)}}
.ck p{margin:0}
.ck-sp{height:var(--ck-lift,0px);background:var(--foot,transparent)}
.ck-t{font:600 11px/1.2 var(--f3),system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--acc-l,var(--muted))}
.ck-x{font-size:14.5px;line-height:1.5}
.ck-x a{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent);text-underline-offset:3px}
.ck-now{font-size:13px;line-height:1.4;color:var(--muted,var(--texto-claro-2))}
.ck-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}
.ck-b button{appearance:none;margin:0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;background:transparent;border:1.5px solid var(--ink,var(--espresso));border-radius:var(--radio-boton);color:var(--ink,var(--espresso));font:600 14px/1 var(--f1),system-ui,sans-serif;cursor:pointer;transition:background-color 160ms ease,color 160ms ease,transform 160ms cubic-bezier(.23,1,.32,1)}
@media (hover:hover){.ck-b button:hover{background:var(--ink,var(--espresso));color:var(--card,var(--blanco))}}
.ck-b button:active{transform:scale(.97)}
.ck-b button:focus-visible,.ck-x a:focus-visible{outline:2px solid var(--ring,var(--burdeos));outline-offset:2px}
@media (max-width:640px){.ck{left:12px;right:12px;bottom:12px;width:auto;padding:14px 14px 12px;gap:10px}.ck-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.ck-x{font-size:13.5px;line-height:1.45}}
@media (prefers-color-scheme:dark){.ck{background:var(--ink,var(--espresso));color:var(--onink,var(--crema));border-color:color-mix(in srgb,var(--onink,var(--crema)) 24%,transparent)}.ck-t{color:var(--acc-d,var(--mon))}.ck-now{color:var(--mon,var(--texto-oscuro-2))}.ck-b button{border-color:var(--onink,var(--crema));color:var(--onink,var(--crema))}.ck-b button:focus-visible,.ck-x a:focus-visible{outline-color:var(--acc-d,var(--onink))}}
@media (prefers-color-scheme:dark) and (hover:hover){.ck-b button:hover{background:var(--onink,var(--crema));color:var(--ink,var(--espresso))}}
@media (prefers-reduced-motion:reduce){.ck,.ck-b button{transition:none}}`

/** «Meta» con notranslate (el resto del texto ya sale traducido de ui-i18n). */
function withMeta(text: string): ReactNode {
  return text.split(/(Meta)/).map((p, i) => (i % 2 ? <span key={i} className="notranslate">{p}</span> : <Fragment key={i}>{p}</Fragment>))
}

export function ConsentBanner({ locale, waitForLang = false }: {
  locale: Locale
  /** Espera a la bienvenida de idioma (LangWelcome): sale después, ya en el idioma elegido, y nunca debajo de ella. */
  waitForLang?: boolean
}) {
  const t = ui(locale)
  const consent = useConsent()
  const langPending = useLangWelcomePending()
  const [reopened, setReopened] = useState(false)
  const caja = useRef<HTMLElement>(null)
  const primero = useRef<HTMLButtonElement>(null)
  const volverAlFoco = useRef<HTMLElement | null>(null)
  const tituloId = useId()

  // «Preferencias de cookies»: el botón del pie (HTML de la plantilla, por eso un listener delegado) o el evento.
  useEffect(() => {
    const abrir = (from: Element | null) => {
      volverAlFoco.current = from instanceof HTMLElement ? from : null
      setReopened(true)
    }
    const alClic = (ev: MouseEvent) => {
      const el = (ev.target as Element | null)?.closest?.(`[${CONSENT_OPEN_ATTR}]`)
      if (!el) return
      ev.preventDefault()
      abrir(el)
    }
    const alEvento = () => abrir(document.activeElement)
    document.addEventListener('click', alClic)
    window.addEventListener(CONSENT_OPEN_EVENT, alEvento)
    return () => {
      document.removeEventListener('click', alClic)
      window.removeEventListener(CONSENT_OPEN_EVENT, alEvento)
    }
  }, [])

  const visible = !(waitForLang && langPending) && (consent === null || (consent !== undefined && reopened))

  // Reabierto a pedido: el foco va al aviso y Escape lo cierra sin cambiar nada. La primera vez no roba el foco.
  useEffect(() => {
    if (!reopened || !visible) return
    primero.current?.focus()
    const esc = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return
      setReopened(false)
      volverAlFoco.current?.focus()
    }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [reopened, visible])

  // La variable sigue el alto real del aviso (cambia con el idioma y el ancho); el LangSwitch la vigila para quedar arriba.
  // Al cerrarse (o desmontarse) se borra y el LangSwitch vuelve a su lugar.
  useEffect(() => {
    const el = caja.current
    if (!visible || !el) return
    const raiz = document.documentElement
    const medir = () => raiz.style.setProperty(CONSENT_LIFT_VAR, `${el.offsetHeight + 24}px`)
    medir()
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(medir)
    ro?.observe(el)
    return () => {
      ro?.disconnect()
      raiz.style.removeProperty(CONSENT_LIFT_VAR)
    }
  }, [visible])

  function elegir(v: Consent) {
    writeConsent(v)
    if (reopened) {
      setReopened(false)
      volverAlFoco.current?.focus()
    }
  }

  return (
    <>
      <style>{CSS}</style>
      {visible && (
        <section ref={caja} className="ck" role="region" aria-labelledby={tituloId} data-consent-banner="">
          <p id={tituloId} className="ck-t">{t('ck.title')}</p>
          <p className="ck-x">
            {withMeta(t('ck.text'))}{' '}
            <a href={legalPdfHref('privacidad', locale)} target="_blank" rel="noopener noreferrer">{t('ck.policy')}</a>
          </p>
          {reopened && consent && <p className="ck-now">{t(consent === 'granted' ? 'ck.nowGranted' : 'ck.nowDenied')}</p>}
          <div className="ck-b">
            <button ref={primero} type="button" onClick={() => elegir('denied')}>{t('ck.reject')}</button>
            <button type="button" onClick={() => elegir('granted')}>{t('ck.accept')}</button>
          </div>
        </section>
      )}
      {/* Al final de la página (después del pie): el alto del aviso, para que no tape el final del pie. */}
      {visible && <div className="ck-sp" aria-hidden="true" data-consent-spacer="" />}
    </>
  )
}
