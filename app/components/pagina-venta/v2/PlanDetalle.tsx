'use client'
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { palabras, rico } from './ui'

// «Ver detalle» de una tarjeta de plan (Elige tu acceso): un <dialog> nativo con showModal() con qué incluye, el precio,
// lo que trae la compra y el mismo botón de compra de la tarjeta (mismo link y `data-l`: el Pixel y la aceptación de
// términos lo toman igual que el de la tarjeta, porque escuchan `#plantilla a[data-l]` en todo el documento).
// - Se abre con el botón «Ver detalle» o tocando la tarjeta (no sus links ni botones). Cierra con Escape, con la X,
//   tocando el fondo o al ir a comprar; el foco vuelve al botón de la tarjeta.
// - Solo existe con JS: el botón aparece después de hidratar y el contenido del modal se arma la primera vez que se
//   abre (el HTML del servidor queda igual, con un solo link de pago por plan).
// - El modal va al final de #plantilla (portal): hereda la paleta del Estratega y no lo mueve el :active de la tarjeta.
// - En el celular es una hoja que sube desde abajo. Con «menos movimiento», sin animación (venta-v2.css).

export interface DetallePlan {
  /** `e` Acceso Estratega, `c` Acceso Creador. */
  plan: 'e' | 'c'
  nombre: string
  precio: string
  unico: string
  /** Solo con la promo de lanzamiento: el precio normal tachado, el ahorro y hasta cuándo. */
  promo?: { antes: string; ahorro: string; despues: string }
  lead: string
  /** La lista completa de «Todo lo que te llevas» de ese plan. */
  incluye: { h: string; p: string }[]
  garantias: string[]
  nota: string
  /** El botón de compra de la tarjeta, igual: sin link no hay botón. */
  cta?: { href: string; l: 'a' | 'b'; texto: string; fuera: boolean }
  textos: { ver: string; cerrar: string; incluye: string; compra: string }
  /** Fondo del modal: espresso (oscuro, la elegida por Gabi) o crema (claro). Por defecto, oscuro. */
  tono?: 'claro' | 'oscuro'
}

const nada = () => () => {}
/** Falso en el servidor y al hidratar; verdadero después (el botón solo sirve con JS). */
const useConJs = () => useSyncExternalStore(nada, () => true, () => false)

export function PlanDetalle({ d, color }: { d: DetallePlan; color: string }) {
  const conJs = useConJs()
  const dlg = useRef<HTMLDialogElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const [armado, setArmado] = useState(false)
  // Dónde va el modal: la #plantilla de esta tarjeta, tomada del botón ya montado (al renderizar puede no existir todavía).
  const [destino, setDestino] = useState<Element | null>(null)
  const montarBtn = useCallback((el: HTMLButtonElement | null) => {
    btn.current = el
    if (el) setDestino(d => d ?? el.closest('#plantilla') ?? document.body)
  }, [])
  const tid = useId()
  const id = `detalle-${d.plan}`

  const volver = useCallback(() => btn.current?.focus({ preventScroll: true }), [])
  const cerrar = useCallback(() => {
    const el = dlg.current
    if (el?.open) el.close()
    volver()
  }, [volver])
  const abrir = useCallback(() => {
    if (!dlg.current || dlg.current.open) return
    flushSync(() => setArmado(true))
    dlg.current?.showModal()
  }, [])

  // Tocar la tarjeta también abre (menos sus links, botones, desplegables y texto seleccionado).
  useEffect(() => {
    const card = btn.current?.closest<HTMLElement>('[data-plan]')
    if (!card) return
    card.classList.add('pd-toca')
    const tocar = (e: MouseEvent) => {
      if ((e.target as Element).closest('a,button,summary,details,input,select,textarea,label,dialog')) return
      if (window.getSelection?.()?.toString()) return
      abrir()
    }
    card.addEventListener('click', tocar)
    return () => { card.removeEventListener('click', tocar); card.classList.remove('pd-toca') }
  }, [abrir, conJs])

  if (!conJs) return null
  return (
    <>
      <button ref={montarBtn} type="button" className="pd-ver" style={{ color }} aria-haspopup="dialog" aria-controls={id} onClick={abrir}>{d.textos.ver}</button>
      {destino && createPortal(
        <dialog
          ref={dlg}
          id={id}
          className="pd"
          data-tono={d.tono ?? 'oscuro'}
          aria-labelledby={tid}
          onClose={volver}
          onClick={e => { if (e.target === e.currentTarget) cerrar() }}
          onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); cerrar() } }}
        >
          {armado && (
            <div className="pd-in">
              {/* Goo suave del título (como el popup de idioma): con el de los títulos chicos la «G» se cerraba. */}
              <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
                <filter id={`pd-goo-${d.plan}`} x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation=".55" /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
              </svg>
              <div className="pd-top">
                <h2 id={tid} className="pd-h" style={{ filter: `url(#pd-goo-${d.plan})` }}>{palabras(d.nombre)}</h2>
                <button type="button" className="pd-x" aria-label={d.textos.cerrar} onClick={cerrar}>
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <div className="pd-cuerpo">
                <p className="pd-precio">
                  <strong>{d.precio}</strong> <span>{d.unico}</span>
                  {d.promo && <> <s>{d.promo.antes}</s> <span className="pd-ahorro">{d.promo.ahorro}</span></>}
                </p>
                {/* Primero a quién le toca el descuento y después cuándo sube el precio (como en la tarjeta). */}
                <p className="pd-lead">{d.lead}</p>
                {d.promo && <p className="pd-nota">{d.promo.despues}</p>}
                <h3 className="pd-sub">{d.textos.incluye}</h3>
                <ul className="pd-lista">
                  {d.incluye.map(x => (
                    <li key={x.h}>
                      <span className="pd-ok" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                      <span><strong>{x.h}</strong>{x.p && <span>{rico(x.p)}</span>}</span>
                    </li>
                  ))}
                </ul>
                <h3 className="pd-sub">{d.textos.compra}</h3>
                <ul className="pd-gar">{d.garantias.map(g => <li key={g}>{g}</li>)}</ul>
                <p className="pd-nota">{d.nota}</p>
              </div>
              {d.cta && (
                <div className="pd-pie">
                  <a href={d.cta.href} data-l={d.cta.l} {...(d.cta.fuera ? { target: '_blank', rel: 'noopener noreferrer nofollow' } : {})} className="pd-cta" onClick={cerrar}>{d.cta.texto}</a>
                </div>
              )}
            </div>
          )}
        </dialog>,
        destino,
      )}
    </>
  )
}
