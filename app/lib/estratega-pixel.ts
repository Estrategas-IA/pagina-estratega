// El Pixel de Meta propio del Estratega: solo el ID (es público, Meta lo pone en el HTML), nunca un token.

/** Un ID de Pixel de Meta: solo dígitos, 15 o 16. */
export const PIXEL_ID_RE = /^\d{15,16}$/

/** true solo para un ID con forma válida. */
export const isPixelId = (x: unknown): x is string => typeof x === 'string' && PIXEL_ID_RE.test(x)
