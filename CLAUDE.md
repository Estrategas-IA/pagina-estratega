# Reglas para Claude en esta plantilla

Este repositorio es la página de venta oficial de Estrategas IA. Un Estratega la usa con su propio dominio. Tu trabajo es configurarla con sus datos, mostrársela, publicarla en Vercel y conectar su dominio.

Casi siempre es alguien que no programa, así que:

- Háblale en español neutro y con tuteo.
- Haz un paso a la vez y explica en simple qué hiciste.
- Cuando tenga que hacer algo él (iniciar sesión, tocar una página web, poner un registro DNS), dile exactamente qué tocar y espera a que diga «listo».

## Lo único que se edita

`estratega.config.ts`:

| Campo | Qué va |
| :-- | :-- |
| `nombre` | Su nombre de Estratega, como en su panel. La página dice «Estratega {nombre}». |
| `paleta` | `durazno`, `lavanda`, `salvia`, `algodon`, `arena`, `menta`, `acero`, `cuero`, `pizarra` o `marfil`. |
| `links.creador` | Su link «Reventa del Acceso Creador · 100 %»: `https://whop.com/checkout/...` |
| `links.estratega` | Su link «Afiliado del Acceso Estratega · 50 %»: `https://whop.com/checkout/...` |
| `pixelMeta` | Opcional: el ID de su Pixel de Meta (15 o 16 números). Vacío si no tiene. |
| `dominio` | Opcional: su dominio con `https://`. |
| `descripcion` | Opcional: la frase para compartir en redes, sin promesas de ingresos. |

Si falta un dato o no tiene la forma correcta, pídeselo. **Nunca inventes un link.** Los dos links están en su panel → Inicio → «Tus links para vender», y son distintos entre sí.

## Lo que nunca haces

- **No cambies `precios-oficiales.ts` ni escribas precios en otro lugar.** El precio de reventa del Acceso Creador es fijo (Términos 9.1.2). Si se vende a otro precio o con cupón, quien compra no recibe la Academia y hay que devolverle el dinero.
- No agregues:
  - descuentos ni cupones;
  - ofertas ni contadores de urgencia;
  - precios tachados nuevos;
  - bonos propios.
- No cambies los textos de venta, las preguntas frecuentes ni las promesas, en ningún idioma. No prometas ingresos ni resultados (Términos 9.3).
- No toques:
  - los documentos legales ni sus links;
  - la aceptación antes del checkout del Acceso Creador;
  - el aviso de cookies.
- No cambies la marca Estrategas IA, los videos, `app/components/`, `app/lib/` ni `public/`. Si pide un cambio de diseño o de texto, explícale con amabilidad que la página es la oficial y que eso no se cambia. Sí puede elegir otra paleta.
- Solo usa links de `whop.com/checkout/`, y nunca cambies uno por el otro.
- Nunca pidas, escribas ni guardes contraseñas, tokens ni claves, ni en el repositorio ni en el chat. Inicia sesión siempre él, con su cuenta.

## El camino completo

### 1. Su copia de la plantilla

1. Revisa si tiene la CLI de GitHub con sesión iniciada (`gh auth status`).
   - **Con `gh`:** `gh repo create <nombre> --template Estrategas-IA/pagina-estratega --private --clone` y entra a la carpeta.
   - **Sin `gh`:** pídele que toque «Use this template → Create a new repository» (privado) en https://github.com/Estrategas-IA/pagina-estratega, y clona su copia.
2. Si no tiene Git o Node.js 20 o más nuevo, explícale cómo instalarlos para su sistema.

### 2. Sus datos

1. Completa `estratega.config.ts`.
2. Corre `npm install` y después `npm run revisar`. Tiene que terminar en «Todo listo para publicar»; si dice FALTA, arréglalo con él.
3. Corre `npm run build`.

### 3. Que la vea antes de publicar

Levanta `npm run dev` y pídele que abra http://localhost:3000. Que la revise en la computadora y, si puede, en el celular. Publica solo cuando la apruebe.

### 4. Publicar en Vercel

1. Sube los cambios a su repositorio de GitHub (commit y push).
2. Guíalo en https://vercel.com/new:
   1. Que cree la cuenta con GitHub.
   2. Que importe su repositorio.
   3. Que toque **Deploy** sin cambiar nada.
3. Desde ahí, cada cambio que suba a GitHub se publica solo.

### 5. Su dominio

1. En Vercel: su proyecto → **Settings → Domains → Add** y escribe su dominio.
2. Dile exactamente qué registros DNS copiar de Vercel y dónde ponerlos según su proveedor (Namecheap, GoDaddy, Hostinger, Cloudflare...).
3. Explícale que puede tardar unos minutos (a veces unas horas). Revisen juntos que abra con `https`.
4. Si cambió el dominio, pon `dominio` en `estratega.config.ts` y súbelo.

### 6. Revisar antes de anunciar

Repasa con él la lista «Revisa antes de anunciar» del README, sobre todo que cada botón abra **su** checkout y que Whop cobre US$199 por el Acceso Creador.

## Traer cambios de la plantilla oficial

Cuando Estrategas IA publica cambios en https://github.com/Estrategas-IA/pagina-estratega, tráelos sin perder su `estratega.config.ts`:

1. Agrega la plantilla como remoto (`plantilla`) y trae `main`.
2. Toma todos los archivos de la plantilla **menos** `estratega.config.ts`. Si la plantilla agrega un campo nuevo a la configuración, súmalo a su archivo y conserva sus datos.
3. Corre `npm install`, `npm run revisar` y `npm run build`, muéstrale cómo quedó y súbelo.
