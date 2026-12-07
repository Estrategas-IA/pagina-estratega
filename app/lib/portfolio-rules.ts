// Las paletas de la página de venta (copia de la plataforma de Estrategas IA). Elige una en estratega.config.ts.

export const PALETAS_LUZ = [
  { id: 'durazno', name: 'Durazno', colors: ['#FFD8C2', '#CBE6D8', '#145C4A', '#2A1A14'], bg: '#FFF3EC' },
  { id: 'lavanda', name: 'Lavanda', colors: ['#E3DAFB', '#FFE0A3', '#4A2491', '#1A1530'], bg: '#F8F5FE' },
  { id: 'salvia', name: 'Salvia', colors: ['#D6E5D4', '#F7CFDB', '#7C1D4C', '#1B231C'], bg: '#F5FAF4' },
  { id: 'algodon', name: 'Algodón', colors: ['#FBD3E2', '#CFE0FF', '#A3124A', '#2A0E1B'], bg: '#FEF2F7' },
  { id: 'arena', name: 'Arena', colors: ['#F4DEC6', '#CDE6E2', '#9A3A1A', '#2B1B12'], bg: '#FCF5EE' },
  { id: 'menta', name: 'Menta', colors: ['#CCEEDF', '#FFE5B3', '#0C4D6B', '#0E1E26'], bg: '#F1FAF6' },
  // Más masculinas: Acero (gris azulado, cuero claro, azul marino) y Cuero (cuero claro, gris niebla, verde botella).
  { id: 'acero', name: 'Acero', colors: ['#DAE2EA', '#EFD9B8', '#1E3A5C', '#10161E'], bg: '#F4F7F9' },
  { id: 'cuero', name: 'Cuero', colors: ['#E8D9C4', '#D3DCE3', '#2D4A3B', '#17140F'], bg: '#F9F4EE' },
  // Más serias: Pizarra (gris perla, hueso, pizarra) y Marfil (marfil, gris piedra, casi negro).
  { id: 'pizarra', name: 'Pizarra', colors: ['#E3E5E8', '#EADFCB', '#33414F', '#0F1215'], bg: '#F7F8F9' },
  { id: 'marfil', name: 'Marfil', colors: ['#EEE7DA', '#D9DCDF', '#202228', '#0B0C0F'], bg: '#FAF8F4' },
] as const
export type LuzId = (typeof PALETAS_LUZ)[number]['id']
/** Las paletas de la página de venta: solo las claras de 4 colores (las del portafolio quedan para el portafolio). Una
 *  paleta vieja guardada (coral, oro…) ya no vale y la página cae en la primera (Durazno). */
export const PAGE_PALETTES = PALETAS_LUZ
export type PagePaletteId = LuzId
export const DEFAULT_PAGE_PALETTE: PagePaletteId = 'durazno'
export const isLuzId = (v: unknown): v is LuzId => typeof v === 'string' && PALETAS_LUZ.some(p => p.id === v)
export const isPagePaletteId = isLuzId
