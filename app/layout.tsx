import type { Metadata } from 'next'
import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { THEME_SCRIPT } from './lib/theme'
import { LANG_SCRIPT } from './lib/locale'
import { estratega } from '@/estratega.config'
import { checkoutWhop } from './lib/links'

const interTight = Inter_Tight({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800', '900'], display: 'swap', variable: '--font-inter-tight' })
const instrumentSerif = Instrument_Serif({ subsets: ['latin'], weight: ['400'], style: ['normal', 'italic'], display: 'swap', variable: '--font-instrument-serif' })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], weight: ['500'], display: 'swap', variable: '--font-jetbrains-mono' })

const dominio = (() => { try { return estratega.dominio ? new URL(estratega.dominio).origin : '' } catch { return '' } })()
const titulo = `Estratega ${estratega.nombre.trim()}`
const descripcion = estratega.descripcion.trim() || 'Crea anuncios con IA que venden y conviértelo en tu negocio, con el Método Estrategas IA.'
// Sin links de Whop la página todavía no vende: que Google no la guarde hasta que esté lista.
const lista = Boolean(checkoutWhop(estratega.links.creador) || checkoutWhop(estratega.links.estratega))

export const metadata: Metadata = {
  ...(dominio ? { metadataBase: new URL(dominio), alternates: { canonical: '/' } } : {}),
  title: titulo,
  description: descripcion,
  openGraph: { type: 'website', title: titulo, description: descripcion, ...(dominio ? { url: '/' } : {}) },
  twitter: { card: 'summary', title: titulo, description: descripcion },
  ...(lista ? {} : { robots: { index: false, follow: false } }),
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" translate="no" suppressHydrationWarning className={`${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}>
      <head><meta name="google" content="notranslate" /><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ';' + LANG_SCRIPT }} /></head>
      <body>{children}</body>
    </html>
  )
}
