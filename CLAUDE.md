# Reglas para Claude Code en esta plantilla

Este repositorio es la página de venta oficial de Estrategas IA. Un Estratega la usa con su propio dominio. Tu trabajo es configurarla con sus datos, revisarla y ayudarle a publicarla en Vercel con su dominio. Háblale en español neutro, con tuteo y en pasos cortos: casi siempre es alguien que no programa.

## Lo único que se edita

`estratega.config.ts`:

- `nombre`: su nombre de Estratega, como en su panel. La página dice «Estratega {nombre}».
- `paleta`: una de `durazno`, `lavanda`, `salvia`, `algodon`, `arena`, `menta`, `acero`, `cuero`, `pizarra` o `marfil`.
- `links.creador`: su link «Reventa del Acceso Creador · 100 %» (`https://whop.com/checkout/...`).
- `links.estratega`: su link «Afiliado del Acceso Estratega · 50 %» (`https://whop.com/checkout/...`).
- `pixelMeta`: opcional, el ID de su Pixel de Meta (15 o 16 números).
- `dominio`: opcional, su dominio con `https://`.
- `descripcion`: opcional, la frase para compartir en redes. Sin promesas de ingresos.

## Lo que nunca haces

- **No cambies `precios-oficiales.ts`** ni escribas precios en otro lugar. El precio de reventa del Acceso Creador es fijo (Términos 9.1.2): si se vende a otro precio o con cupón, quien compra no recibe la Academia y hay que devolverle el dinero.
- No agregues descuentos, cupones, ofertas, contadores de urgencia, precios tachados nuevos ni «bonos» propios.
- No cambies los textos de venta, las preguntas frecuentes ni las promesas, en ningún idioma. No prometas ingresos ni resultados (Términos 9.3).
- No toques los documentos legales, sus links, la aceptación antes del checkout del Acceso Creador ni el aviso de cookies.
- No cambies la marca Estrategas IA, los videos, `app/components/` ni `app/lib/`. Si el Estratega pide un cambio de diseño o de texto, explícale que la página es la oficial y que eso no se cambia.
- No uses links que no sean de `whop.com/checkout/`, y no intercambies el link de Creador con el de Estratega.
- Nunca pidas, escribas ni guardes contraseñas, tokens ni claves en el repositorio. El Estratega entra a Vercel, GitHub y su proveedor de dominio con su propia cuenta.

## Cómo trabajas

1. Pídele los datos que falten (los links están en su panel → Inicio → «Tus links para vender»).
2. Completa `estratega.config.ts`.
3. Corre `npm install`, después `npm run revisar` (tiene que terminar en «Todo listo para publicar») y después `npm run build`.
4. Muéstrale la página con `npm run dev` en `http://localhost:3000`, en la computadora y en el celular.
5. Guíalo para subir los cambios a GitHub, importar el repositorio en Vercel (sin cambiar la configuración) y conectar su dominio en Vercel → Settings → Domains, con los registros DNS que le muestra Vercel.
6. Al final, repasa con él la lista «Revisa antes de anunciar» del README.

## Traer cambios de la plantilla oficial

Cuando Estrategas IA publica cambios en https://github.com/Estrategas-IA/pagina-estratega, tráelos sin perder su `estratega.config.ts`:

1. Agrega la plantilla como remoto (`plantilla`) y trae `main`.
2. Toma los archivos de la plantilla **menos** `estratega.config.ts`. Si la plantilla agrega un campo nuevo a la configuración, súmalo a su archivo y conserva sus datos.
3. Corre `npm run revisar` y `npm run build`, y súbelo.
