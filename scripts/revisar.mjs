// npm run revisar — revisa estratega.config.ts antes de publicar. No cambia nada: solo te dice qué está bien y qué falta.
import { readFileSync } from 'node:fs'

const cfg = readFileSync(new URL('../estratega.config.ts', import.meta.url), 'utf8')
const precios = readFileSync(new URL('../precios-oficiales.ts', import.meta.url), 'utf8')
const campo = (nombre) => cfg.match(new RegExp(`\\n\\s*${nombre}:\\s*'([^']*)'`))?.[1] ?? null

const PALETAS = ['durazno', 'lavanda', 'salvia', 'algodon', 'arena', 'menta', 'acero', 'cuero', 'pizarra', 'marfil']
const checkout = (v) => { try { const u = new URL(v); return u.protocol === 'https:' && /^(www\.)?whop\.com$/.test(u.hostname) && u.pathname.startsWith('/checkout/') } catch { return false } }

const nombre = campo('nombre'), paleta = campo('paleta'), creador = campo('creador'), estratega = campo('estratega')
const pixel = campo('pixelMeta'), dominio = campo('dominio')
const bien = [], mal = [], ojo = []

if (!nombre || nombre.trim() === '' || nombre === 'Tu nombre') mal.push('nombre: escribe tu nombre de Estratega (el de tu panel).')
else bien.push(`nombre: «Estratega ${nombre.trim()}»`)

if (!PALETAS.includes(paleta ?? '')) mal.push(`paleta: «${paleta}» no existe. Usa una de: ${PALETAS.join(', ')}.`)
else bien.push(`paleta: ${paleta}`)

if (!creador) ojo.push('links.creador está vacío: la página no muestra el botón del Acceso Creador.')
else if (!checkout(creador)) mal.push('links.creador: tiene que ser tu link de Whop https://whop.com/checkout/... («Reventa del Acceso Creador» en tu panel).')
else bien.push('links.creador: link de checkout de Whop')

if (!estratega) ojo.push('links.estratega está vacío: la página no muestra el botón del Acceso Estratega.')
else if (!checkout(estratega)) mal.push('links.estratega: tiene que ser tu link de Whop https://whop.com/checkout/... («Afiliado del Acceso Estratega» en tu panel).')
else bien.push('links.estratega: link de checkout de Whop')

if (creador && estratega && creador === estratega) mal.push('links: el de Creador y el de Estratega son iguales. Son dos links distintos (míralos en tu panel).')
if (!creador && !estratega) ojo.push('Sin ningún link, la página dice que todavía no está activa y Google no la guarda.')

if (pixel && !/^\d{15,16}$/.test(pixel)) mal.push('pixelMeta: el ID de tu Pixel son 15 o 16 números (o déjalo vacío).')
else if (pixel) bien.push('pixelMeta: ID con forma válida')

if (dominio) {
  try {
    const u = new URL(dominio)
    if (u.protocol !== 'https:') throw new Error('http')
    bien.push(`dominio: ${u.origin}`)
  } catch {
    mal.push('dominio: escríbelo completo con https, por ejemplo https://tunombre.com')
  }
} else ojo.push('dominio vacío: la página funciona igual, pero conviene ponerlo para compartirla en redes.')

const num = (n) => precios.match(new RegExp(`${n} = (\\d+(?:\\.\\d+)?)`))?.[1]
console.log('\nPrecios que muestra tu página (precios-oficiales.ts, no se cambian):')
console.log(`  Acceso Creador US$${num('PRECIO_ACCESO_CREADOR')} · Acceso Estratega US$${num('PRECIO_ACCESO_ESTRATEGA')}`)
console.log('  Tienen que ser los mismos de tu panel. Si vendes a otro precio, quien te compra no recibe la Academia.\n')

for (const x of bien) console.log(`  OK     ${x}`)
for (const x of ojo) console.log(`  OJO    ${x}`)
for (const x of mal) console.log(`  FALTA  ${x}`)
console.log(mal.length ? '\nArregla lo que dice FALTA y vuelve a correr npm run revisar.\n' : '\nTodo listo para publicar.\n')
process.exit(mal.length ? 1 : 0)
