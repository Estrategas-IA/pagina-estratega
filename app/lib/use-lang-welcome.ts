'use client'
import { useSyncExternalStore } from 'react'
import { readLangWelcomePending, subscribeLangWelcome } from './lang-welcome'

const pending = () => readLangWelcomePending()
const onServer = () => false

/** true mientras la bienvenida de idioma está pendiente. En el servidor y en la hidratación, false (no se pinta nada). */
export function useLangWelcomePending(): boolean {
  return useSyncExternalStore(subscribeLangWelcome, pending, onServer)
}
