// Los colores de la marca (Guía de marca 2027, punto 6) para lo que no puede leer variables CSS: la imagen para compartir
// (/og, satori) y los PDF (pdf-lib). Son los mismos valores de app/globals.css, que es donde los usa el resto del sitio;
// __tests__/marca-2027.test.ts verifica que coincidan.
export const MARCA = {
  burdeos: '#4D0E12', rubi: '#6B0B0C', rubiVivo: '#7A1418',
  celeste: '#A5BCD6', mantequilla: '#F5EFC6',
  espresso: '#231815', espressoProfundo: '#1C1311', espresso2: '#2E201C',
  cacao: '#4A2E27', crema: '#FBF7EE', crema2: '#F3EBDD', blanco: '#FFFFFF',
  textoClaro2: '#6B5A52', textoOscuro2: '#D9CFC4', textoOscuro3: '#BFB3A8',
  bordeClaro: '#E8DFCF', bordeOscuro: '#3A2621',
} as const

/** Nombre de la variable CSS de cada color (burdeos → --burdeos, espressoProfundo → --espresso-profundo, textoClaro2 → --texto-claro-2). */
export const marcaVar = (k: keyof typeof MARCA) => '--' + k.replace(/([A-Z])/g, '-$1').replace(/(\d)/g, '-$1').toLowerCase()
