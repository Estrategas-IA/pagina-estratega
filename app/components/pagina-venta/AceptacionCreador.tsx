'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { ui } from '@/app/lib/ui-i18n'
import { legalPdfHref } from '@/app/lib/legal-links'
import { announceCheckout } from '@/app/lib/meta-pixel'

// Antes de abrir el checkout de Acceso Creador en la página de un Estratega, quien compra acepta Términos, Privacidad
// y Devoluciones (en las cuentas conectadas Whop no lo pide). Solo los botones `a[data-l="a"]` de la plantilla:
// el de Acceso Estratega (data-l="b") y la portada no pasan por acá. Sin JS, los links siguen yendo directo al pago.

// Los estilos van con el componente (como el aviso de cookies): la página de venta v2 no carga sales-page.css, y sin
// ellos el recuadro salía como texto suelto debajo del pie. Colores y letras de la marca (globals.css), sin hex.
const CSS = `.lg-fondo{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;background:color-mix(in srgb,var(--espresso) 55%,transparent)}
.lg-fondo *,.lg-fondo *::before,.lg-fondo *::after{box-sizing:border-box}
.lg-caja{width:100%;max-width:440px;max-height:calc(100dvh - 32px);overflow-y:auto;margin:0;padding:24px;display:flex;flex-direction:column;gap:16px;background:var(--crema);color:var(--espresso);border:2px solid var(--espresso);border-radius:18px;box-shadow:5px 5px 0 var(--espresso),0 24px 60px -20px color-mix(in srgb,var(--espresso-profundo) 60%,transparent);font-family:var(--font-texto),system-ui,sans-serif;text-align:left;animation:lg-entra 220ms cubic-bezier(.23,1,.32,1)}
@keyframes lg-entra{from{opacity:0;transform:translateY(8px) scale(.98)}}
.lg-titulo{margin:0;font-family:var(--font-serif),Georgia,serif;font-size:28px;line-height:1.15;font-weight:400;color:var(--burdeos)}
.lg-tilde{display:flex;gap:12px;align-items:flex-start;margin:0;font-size:16px;line-height:1.5;cursor:pointer}
.lg-tilde input{flex:none;width:20px;height:20px;margin:3px 0 0;accent-color:var(--burdeos);cursor:pointer}
.lg-tilde a,.lg-texto{color:var(--burdeos)}
.lg-tilde a{text-decoration:underline;text-underline-offset:2px}
.lg-texto{margin:0;font-size:16px;line-height:1.5;color:var(--espresso)}
.lg-error{margin:0;color:var(--rubi);font-size:15px;line-height:1.45}
.lg-acciones{display:flex;flex-direction:column;gap:8px}
.lg-btn{display:flex;justify-content:center;align-items:center;min-height:52px;padding:0 24px;border:2px solid var(--espresso);border-radius:999px;background:var(--burdeos);color:var(--crema);box-shadow:3px 3px 0 var(--espresso);font:600 16px var(--font-texto),system-ui,sans-serif;text-decoration:none;cursor:pointer;transition:background-color .2s ease,transform 160ms cubic-bezier(.23,1,.32,1),box-shadow 160ms cubic-bezier(.23,1,.32,1)}
@media (hover:hover){.lg-btn:not(:disabled):hover{background:var(--rubi);color:var(--crema)}}
.lg-btn:not(:disabled):active{transform:translate(2px,2px);box-shadow:1px 1px 0 var(--espresso)}
.lg-btn:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
.lg-volver{min-height:44px;padding:0 12px;background:none;border:0;color:var(--espresso);font:500 15px var(--font-texto),system-ui,sans-serif;text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.lg-volver:disabled{opacity:.45;cursor:not-allowed}
.lg-btn:focus-visible,.lg-volver:focus-visible,.lg-tilde input:focus-visible,.lg-tilde a:focus-visible{outline:2px solid var(--burdeos);outline-offset:3px}
@media (max-width:480px){.lg-caja{padding:20px;border-radius:16px}.lg-titulo{font-size:24px}}
@media (prefers-reduced-motion:reduce){.lg-caja{animation:none}.lg-btn{transition:none}}`

type Estado = 'cerrado' | 'abierto' | 'enviando' | 'error' | 'listo'

const SELECTOR = '#plantilla a[data-l="a"]'

// `locale`: el idioma de quien visita. Las etiquetas y los 3 links van en ese idioma (el PDF traducido; en español, el
// original).
export function AceptacionCreador({ checkoutA, locale }: { checkoutA: string; locale?: string }) {
  const t = ui(locale)
  const [estado, setEstado] = useState<Estado>('cerrado')
  const [acepto, setAcepto] = useState(false)
  const tildeRef = useRef<HTMLInputElement>(null)
  const volverAlFoco = useRef<HTMLElement | null>(null)
  const tituloId = useId()

  // Un solo listener para todos los botones de Creador (hay más de uno con el mismo link).
  useEffect(() => {
    const interceptar = (ev: MouseEvent) => {
      if (ev.type === 'auxclick' && ev.button !== 1) return
      const a = (ev.target as Element | null)?.closest?.(SELECTOR)
      if (!(a instanceof HTMLAnchorElement)) return
      ev.preventDefault()
      // Desde el modal «Ver detalle» (que se cierra al tocar el botón), el foco vuelve a donde quedó: su tarjeta.
      volverAlFoco.current = a.closest('dialog') ? (document.activeElement as HTMLElement | null) : a
      setEstado('abierto')
    }
    document.addEventListener('click', interceptar)
    document.addEventListener('auxclick', interceptar)
    return () => {
      document.removeEventListener('click', interceptar)
      document.removeEventListener('auxclick', interceptar)
    }
  }, [])

  const abierto = estado !== 'cerrado'

  useEffect(() => {
    if (!abierto) return
    tildeRef.current?.focus()
    const esc = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return
      setEstado(e => (e === 'enviando' ? e : 'cerrado'))
      volverAlFoco.current?.focus()
    }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [abierto])

  function cerrar() {
    setEstado('cerrado')
    volverAlFoco.current?.focus()
  }

  function continuar() {
    if (!acepto || estado === 'enviando') return
    window.open(checkoutA, '_blank', 'noopener,noreferrer')
    announceCheckout('a') // InitiateCheckout recién acá (con consentimiento), no al abrir este recuadro
    setEstado('listo')
  }

  if (!abierto) return null
  const enviando = estado === 'enviando'
  return (
    <>
    <style>{CSS}</style>
    <div className="lg-fondo" onClick={e => { if (e.target === e.currentTarget && !enviando) cerrar() }}>
      <div className="lg-caja" role="dialog" aria-modal="true" aria-labelledby={tituloId}>
        <h2 id={tituloId} className="lg-titulo">{t('acc.title')}</h2>
        {estado === 'listo' ? (
          <>
            <p className="lg-texto" role="status">{t('acc.opened')}</p>
            <div className="lg-acciones">
              <a className="lg-btn" href={checkoutA} target="_blank" rel="noopener noreferrer">{t('acc.goPay')}</a>
              <button type="button" className="lg-volver" onClick={cerrar}>{t('acc.back')}</button>
            </div>
          </>
        ) : (
          <>
            <label className="lg-tilde">
              <input ref={tildeRef} type="checkbox" checked={acepto} onChange={e => setAcepto(e.target.checked)} disabled={enviando} />
              <span>
                {t('acc.pre')}
                <a href={legalPdfHref('terminos', locale)} target="_blank" rel="noopener noreferrer">{t('acc.terms')}</a>{t('acc.mid1')}
                <a href={legalPdfHref('privacidad', locale)} target="_blank" rel="noopener noreferrer">{t('acc.privacy')}</a>{t('acc.mid2')}
                <a href={legalPdfHref('devoluciones', locale)} target="_blank" rel="noopener noreferrer">{t('acc.refunds')}</a>{t('acc.post')}
              </span>
            </label>
            {estado === 'error' && <p className="lg-error" role="alert">{t('acc.error')}</p>}
            <div className="lg-acciones">
              <button type="button" className="lg-btn" onClick={continuar} disabled={!acepto || enviando}>{t('acc.continue')}</button>
              <button type="button" className="lg-volver" onClick={cerrar} disabled={enviando}>{t('acc.back')}</button>
            </div>
          </>
        )}
      </div>
    </div>
    </>
  )
}
