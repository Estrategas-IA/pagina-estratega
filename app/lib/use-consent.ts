'use client'
import { useSyncExternalStore } from 'react'
import { readConsent, subscribeConsent, type Consent } from './consent'

const subscribe = (cb: () => void) => subscribeConsent(() => cb())
const fromCookie = () => readConsent()
const onServer = () => undefined

/**
 * La decisión de quien visita: 'granted' | 'denied', null si todavía no decidió, y undefined en el servidor y en el
 * primer render (antes de leer la cookie). MetaPixel carga solo cuando esto es 'granted'.
 */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore<Consent | null | undefined>(subscribe, fromCookie, onServer)
}
