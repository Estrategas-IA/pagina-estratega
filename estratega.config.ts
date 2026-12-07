// TU PÁGINA: lo único que tienes que completar está en este archivo.
// Copia los datos de tu panel de Estrategas IA (Inicio → «Tus links para vender» y «Mi página»).
// Los precios NO van acá: están en precios-oficiales.ts y no se cambian.

import type { PagePaletteId } from '@/app/lib/portfolio-rules'

export const estratega: {
  nombre: string
  paleta: PagePaletteId
  links: { creador: string; estratega: string }
  pixelMeta: string
  dominio: string
  descripcion: string
} = {
  /** Tu nombre de Estratega, como en tu panel. La página dice «Estratega {nombre}». */
  nombre: 'Tu nombre',

  /** Los colores de tu página: durazno, lavanda, salvia, algodon, arena, menta, acero, cuero, pizarra o marfil. */
  paleta: 'durazno',

  links: {
    /** «Reventa del Acceso Creador · 100 %»: https://whop.com/checkout/ch_... (el de tu panel). */
    creador: '',
    /** «Afiliado del Acceso Estratega · 50 %»: https://whop.com/checkout/ch_... (el de tu panel). */
    estratega: '',
  },

  /** Opcional: el ID de tu Pixel de Meta (15 o 16 números). Vacío = sin Pixel. */
  pixelMeta: '',

  /** Opcional: tu dominio con https (por ejemplo https://tunombre.com). Sirve para compartir la página en redes. */
  dominio: '',

  /** Opcional: la frase que sale al compartir tu página. Vacío = la de siempre. */
  descripcion: '',
}
