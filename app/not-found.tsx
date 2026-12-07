import Link from 'next/link'

export default function NotFound() {
  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'var(--font-texto)' }}>
      <div>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 32, margin: '0 0 16px' }}>Esta página no existe.</p>
        <Link href="/" style={{ color: 'var(--burdeos)' }}>Ir al inicio</Link>
      </div>
    </main>
  )
}
