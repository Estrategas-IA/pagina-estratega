'use client'
import { useEffect, useRef } from 'react'
import { useConsent } from '@/app/lib/use-consent'
import { CHECKOUT_EVENT, checkoutParams, loadEstrategaPixel, loadMetaPixel, revokeMetaPixel, trackEstratega, trackMeta, type CheckoutKey, type CheckoutValues, type PixelParams } from '@/app/lib/meta-pixel'

// Meta Pixel de la casa en las páginas de venta. Solo lo montan HomeVenta (/) y SalesPage (/e/[slug]). No pinta nada.
// - Con consentimiento (ya guardado o recién aceptado, sin recargar): carga el Pixel y dispara PageView y ViewContent
//   una vez por página. Con «Rechazar» (o sin decidir) no carga nada; si se rechaza después, no se dispara nada más.
// - InitiateCheckout solo cuando la persona va de verdad al pago de Whop: clic en los botones `data-l` que salen directo
//   (`direct`), o el aviso CHECKOUT_EVENT de quien abre el checkout después de un paso propio (AceptacionCreador).
// - Nunca Purchase: la compra se confirma en Whop y la manda el servidor.
// - `estratega` (solo en /e/[slug], si guardó uno en el panel): su propio Pixel, además del de la casa y con el mismo
//   consentimiento. Recibe PageView al cargar e InitiateCheckout con los mismos parámetros; cada evento va con
//   trackSingle a su Pixel, así ninguno de los dos recibe los del otro.

const SELECTOR = '#plantilla a[data-l]'
const esCheckout = (k: unknown): k is CheckoutKey => k === 'a' || k === 'b'

export function MetaPixel({ content, direct, values, estratega = '' }: { content: PixelParams; direct: CheckoutKey[]; values: CheckoutValues; estratega?: string }) {
  const consent = useConsent()
  const visto = useRef(false)
  const vistoE = useRef(false)

  useEffect(() => {
    if (consent === 'denied') { revokeMetaPixel(); return }
    if (consent !== 'granted') return
    if (loadMetaPixel() && !visto.current) {
      visto.current = true
      trackMeta('PageView')
      trackMeta('ViewContent', content)
    }
    if (estratega && loadEstrategaPixel(estratega) && !vistoE.current) {
      vistoE.current = true
      trackEstratega(estratega, 'PageView')
    }
  }, [consent, content, estratega])

  useEffect(() => {
    const alPago = (k: CheckoutKey) => {
      const params = checkoutParams(k, values)
      trackMeta('InitiateCheckout', params)
      if (estratega) trackEstratega(estratega, 'InitiateCheckout', params)
    }
    const clic = (ev: MouseEvent) => {
      if (ev.type === 'auxclick' && ev.button !== 1) return
      const a = (ev.target as Element | null)?.closest?.(SELECTOR)
      if (!(a instanceof HTMLAnchorElement)) return
      const k = a.getAttribute('data-l')
      if (esCheckout(k) && direct.includes(k)) alPago(k)
    }
    const aviso = (ev: Event) => {
      const k = (ev as CustomEvent<unknown>).detail
      if (esCheckout(k)) alPago(k)
    }
    document.addEventListener('click', clic)
    document.addEventListener('auxclick', clic)
    window.addEventListener(CHECKOUT_EVENT, aviso)
    return () => {
      document.removeEventListener('click', clic)
      document.removeEventListener('auxclick', clic)
      window.removeEventListener(CHECKOUT_EVENT, aviso)
    }
  }, [direct, values, estratega])

  return null
}
