// Textos fijos de la página (aviso de cookies, idiomas, aceptación de compra) en español, inglés y portugués.
// Copia de la plataforma de Estrategas IA: no los cambies (son los mismos de la página oficial).
import { DEFAULT_LOCALE, isLocale, type Locale } from './content-shared'

const ES = {
  "acc.back": "Volver",
  "acc.continue": "Continuar al pago",
  "acc.error": "No se pudo guardar la aceptación. Intenta de nuevo.",
  "acc.goPay": "Ir al pago",
  "acc.mid1": ", la ",
  "acc.mid2": " y la ",
  "acc.opened": "Se abrió el pago en una pestaña nueva. ¿No lo ves?",
  "acc.post": ".",
  "acc.pre": "He leído y acepto los ",
  "acc.privacy": "Política de Privacidad",
  "acc.refunds": "Política de Devoluciones",
  "acc.terms": "Términos y Condiciones",
  "acc.title": "Antes de continuar",
  "ck.accept": "Aceptar",
  "ck.aria": "Aviso de cookies",
  "ck.nowDenied": "Ahora están rechazadas.",
  "ck.nowGranted": "Ahora están aceptadas.",
  "ck.policy": "Política de privacidad",
  "ck.prefs": "Preferencias de cookies",
  "ck.reject": "Rechazar",
  "ck.text": "Usamos cookies técnicas para que la página funcione. Si aceptas, también usamos las cookies de medición de Meta para saber qué anuncios funcionan. Puedes cambiar tu decisión cuando quieras.",
  "ck.title": "Tu privacidad",
  "lw.close": "Cerrar y seguir en este idioma",
  "lw.continue": "Continuar en español",
  "lw.em": "idioma",
  "lw.hi": "Te damos la bienvenida",
  "lw.name": "Español",
  "lw.pitch": "Aprende a vender con IA",
  "lw.sub": "Puedes cambiarlo cuando quieras desde el selector de abajo.",
  "lw.suggested": "Sugerido",
  "lw.title": "Elige tu ",
  "sp.inactive": "Esta página todavía no está activa. Vuelve en unos días.",
  "sp.method": "Con la metodología de Estrategas IA",
  "top.lang": "Idioma",
} as const

export type UiKey = keyof typeof ES
type Dict = Record<UiKey, string>

const EN: Dict = {
  "acc.back": "Back",
  "acc.continue": "Continue to checkout",
  "acc.error": "The acceptance could not be saved. Try again.",
  "acc.goPay": "Go to checkout",
  "acc.mid1": ", the ",
  "acc.mid2": " and the ",
  "acc.opened": "The checkout opened in a new tab. Can you not see it?",
  "acc.post": ".",
  "acc.pre": "I have read and accept the ",
  "acc.privacy": "Privacy Policy",
  "acc.refunds": "Refund Policy",
  "acc.terms": "Terms and Conditions",
  "acc.title": "Before you continue",
  "ck.accept": "Accept",
  "ck.aria": "Cookie notice",
  "ck.nowDenied": "They are currently rejected.",
  "ck.nowGranted": "They are currently accepted.",
  "ck.policy": "Privacy policy",
  "ck.prefs": "Cookie preferences",
  "ck.reject": "Reject",
  "ck.text": "We use technical cookies so the page works. If you accept, we also use Meta measurement cookies to see which ads work. You can change your choice anytime.",
  "ck.title": "Your privacy",
  "lw.close": "Close and keep this language",
  "lw.continue": "Continue in English",
  "lw.em": "language",
  "lw.hi": "Welcome",
  "lw.name": "English",
  "lw.pitch": "Learn to sell with AI",
  "lw.sub": "You can change it anytime from the selector at the bottom.",
  "lw.suggested": "Suggested",
  "lw.title": "Choose your ",
  "sp.inactive": "This page is not active yet. Come back in a few days.",
  "sp.method": "With the Estrategas IA methodology",
  "top.lang": "Language",
}

const PT: Dict = {
  "acc.back": "Voltar",
  "acc.continue": "Continuar para o pagamento",
  "acc.error": "Não foi possível salvar o aceite. Tente de novo.",
  "acc.goPay": "Ir para o pagamento",
  "acc.mid1": ", a ",
  "acc.mid2": " e a ",
  "acc.opened": "O pagamento abriu em uma nova aba. Não está vendo?",
  "acc.post": ".",
  "acc.pre": "Li e aceito os ",
  "acc.privacy": "Política de Privacidade",
  "acc.refunds": "Política de Reembolso",
  "acc.terms": "Termos e Condições",
  "acc.title": "Antes de continuar",
  "ck.accept": "Aceitar",
  "ck.aria": "Aviso de cookies",
  "ck.nowDenied": "Agora estão recusados.",
  "ck.nowGranted": "Agora estão aceitos.",
  "ck.policy": "Política de privacidade",
  "ck.prefs": "Preferências de cookies",
  "ck.reject": "Recusar",
  "ck.text": "Usamos cookies técnicos para a página funcionar. Se você aceitar, também usamos os cookies de medição da Meta para saber quais anúncios funcionam. Você pode mudar sua escolha quando quiser.",
  "ck.title": "Sua privacidade",
  "lw.close": "Fechar e continuar neste idioma",
  "lw.continue": "Continuar em português",
  "lw.em": "idioma",
  "lw.hi": "Boas-vindas",
  "lw.name": "Português",
  "lw.pitch": "Aprenda a vender com IA",
  "lw.sub": "Você pode mudar quando quiser no seletor lá embaixo.",
  "lw.suggested": "Sugerido",
  "lw.title": "Escolha seu ",
  "sp.inactive": "Esta página ainda não está ativa. Volte em alguns dias.",
  "sp.method": "Com a metodologia da Estrategas IA",
  "top.lang": "Idioma",
}

const DICTS: Record<Locale, Dict> = { es: ES, en: EN, pt: PT }

export type T = ((key: UiKey, vars?: Record<string, string | number>) => string) & { locale: Locale }

const fill = (s: string, vars?: Record<string, string | number>) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s)

/** Traductor del idioma pedido. Un idioma inválido cae al español. */
export function ui(locale: unknown = DEFAULT_LOCALE): T {
  const l = isLocale(locale) ? locale : DEFAULT_LOCALE
  const d = DICTS[l]
  return Object.assign((key: UiKey, vars?: Record<string, string | number>) => fill(d[key] ?? ES[key], vars), { locale: l })
}
