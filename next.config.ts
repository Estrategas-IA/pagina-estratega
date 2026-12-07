import type { NextConfig } from 'next'

// Cabeceras de seguridad (las mismas de la página oficial): ningún otro sitio puede mostrar tu página dentro de un
// marco, el navegador respeta el tipo de cada archivo y a Meta le llega de qué página viene cada visita.
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer-when-downgrade' },
        ],
      },
    ]
  },
}

export default nextConfig
