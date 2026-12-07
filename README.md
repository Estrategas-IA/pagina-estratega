# Página de venta para Estrategas · tu dominio propio

Esta es la **plantilla oficial de Estrategas IA** para que cada Estratega tenga la página de venta en **su propio dominio** (por ejemplo `tunombre.com`), con su nombre, sus colores y sus links de Whop.

Es la misma página que tienes en tu panel: los mismos textos, videos y precios, en español, inglés y portugués, con el aviso de cookies y los documentos legales. Lo único que cambias está en **un solo archivo**: `estratega.config.ts`.

> **Solo para Estrategas con el Acceso Estratega activo.** La página, sus textos, su diseño y sus videos son de Estrategas IA (Términos y Condiciones, 8.1 y 9.1.4). Puedes usarla para revender mientras tu Acceso Estratega esté activo.

---

## Antes de empezar: el precio es fijo

> **IMPORTANTE.** El Acceso Creador se revende **siempre a US$199**, sin descuentos, cupones ni recargos (Términos y Condiciones, 9.1.2).
>
> Si en Whop vendes a otro precio o con un cupón, **la persona que te compra no recibe la Academia**. Estrategas IA lo ve en su panel y hay que devolverle el dinero, y tu reventa puede quedar suspendida.
>
> Cambiar un precio en este código **no cambia lo que cobra Whop**: solo haría que tu página muestre un precio falso. Por eso los precios están en `precios-oficiales.ts` y ese archivo no se toca.

---

## Qué trae

- La página de venta oficial completa, con sus 14 secciones, sus videos y su movimiento.
- Los tres idiomas (español, inglés y portugués). Quien visita elige el suyo.
- Tus 10 paletas de colores, las mismas de «Mi página».
- El aviso de cookies. Tu Pixel de Meta carga solo si la persona acepta.
- Antes de pagar el Acceso Creador, la persona acepta los Términos, la Privacidad y las Devoluciones.
- Los documentos legales se abren desde el sitio oficial (`estrategasia.co`), así siempre se ve la versión vigente.
- Cabeceras de seguridad, para que nadie pueda meter tu página dentro de otro sitio.
- `npm run revisar`, que te dice si tu configuración está bien antes de publicar.

## Qué puedes cambiar y qué no

| Puedes cambiar (en `estratega.config.ts`) | No se cambia |
| --- | --- |
| Tu nombre de Estratega | Los precios (`precios-oficiales.ts`) |
| Tu paleta de colores | Los textos de venta, las promesas y las preguntas frecuentes |
| Tus dos links de Whop | Los documentos legales y la aceptación antes de pagar |
| Tu Pixel de Meta (opcional) | La marca Estrategas IA y los videos |
| Tu dominio y la frase para compartir | Descuentos, cupones u ofertas propias |

Los textos dicen lo mismo que la página oficial a propósito. No se puede prometer algo que el producto no es ni prometer ingresos (Términos y Condiciones, 9.3).

---

## Lo que necesitas

1. **Tus dos links de Whop.** Están en tu panel de Estrategas IA → Inicio → «Tus links para vender»:
   - **Reventa del Acceso Creador · 100 %** → `https://whop.com/checkout/ch_...`
   - **Afiliado del Acceso Estratega · 50 %** → `https://whop.com/checkout/ch_...`
2. **Una cuenta de GitHub** (gratis).
3. **Una cuenta de Vercel** (gratis). Ahí se publica la página.
4. **Tu dominio** (por ejemplo, de Namecheap, GoDaddy, Hostinger o Cloudflare).
5. **Claude Code**, que hace la parte técnica por ti.

## Paso a paso

### 1. Crea tu copia de la plantilla

Arriba en esta página, toca **Use this template → Create a new repository**. Ponle un nombre (por ejemplo `mi-pagina`) y elige **Private**. Esa copia es tuya.

### 2. Pídele a Claude Code que la arme

Abre tu copia con Claude Code y pega este pedido, con tus datos:

```text
Arma mi página de venta de Estratega con esta plantilla. Sigue las reglas de CLAUDE.md.
- Mi nombre de Estratega: ESCRIBE TU NOMBRE
- Mi paleta: ESCRIBE UNA (durazno, lavanda, salvia, algodon, arena, menta, acero, cuero, pizarra o marfil)
- Link «Reventa del Acceso Creador»: PEGA TU LINK https://whop.com/checkout/ch_...
- Link «Afiliado del Acceso Estratega»: PEGA TU LINK https://whop.com/checkout/ch_...
- Mi Pixel de Meta (opcional): ESCRIBE EL ID O DÉJALO VACÍO
- Mi dominio: https://ESCRIBE-TU-DOMINIO.com
Después corre npm run revisar y npm run build, muéstrame cómo se ve y ayúdame a publicarla en Vercel y a conectar mi dominio.
```

Claude Code completa `estratega.config.ts`, revisa que todo esté bien y te guía para publicar.

### 3. Publícala en Vercel

1. Entra a [vercel.com/new](https://vercel.com/new) e importa tu repositorio de GitHub.
2. No cambies nada de la configuración y toca **Deploy**.
3. En un minuto tienes tu página en una dirección `.vercel.app`. Ábrela y revísala.

### 4. Conecta tu dominio

1. En Vercel: tu proyecto → **Settings → Domains → Add** y escribe tu dominio.
2. Vercel te muestra los registros DNS que tienes que poner en tu proveedor de dominio (Namecheap, GoDaddy, etc.).
3. Cuando el dominio queda en verde, tu página ya está en `https://tudominio.com`.

### 5. Revisa antes de anunciar

- [ ] Sale «Estratega {tu nombre}» arriba y en el pie.
- [ ] El botón del Acceso Creador pide aceptar los documentos y después abre **tu** checkout de Whop a **US$199**.
- [ ] El botón del Acceso Estratega abre **tu** link de afiliado.
- [ ] El precio que muestra Whop es el mismo que muestra la página.
- [ ] El aviso de cookies aparece y los links a Privacidad y Términos abren los PDF.
- [ ] La página se ve bien en el celular.

---

## Cuando Estrategas IA cambie algo

Si cambia un precio, un texto o un documento legal, Estrategas IA avisa a todos los Estrategas.

- **Documentos legales:** no tienes que hacer nada, tu página ya abre los vigentes.
- **Precios o textos:** pídele a Claude Code:

  ```text
  Trae los cambios de la plantilla oficial https://github.com/Estrategas-IA/pagina-estratega sin tocar mi estratega.config.ts, corre npm run revisar y npm run build, y publícalo.
  ```

## Preguntas frecuentes

**¿Sigo teniendo mi página en la plataforma?**
Sí. Tu página de «Mi página» sigue funcionando. Esta es otra puerta de entrada, con tu dominio.

**¿Quién cobra?**
Whop, igual que siempre. Esta página solo lleva a tus checkouts. El Acceso Creador entra a tu cuenta de Whop y el Acceso Estratega te deja tu comisión de afiliado.

**¿Puedo cambiar los textos o agregar un descuento?**
No. Los textos y los precios son los oficiales. Un descuento o un cupón deja a tu cliente sin la Academia.

**¿Puedo cambiar mis links después?**
Sí. Cambia `estratega.config.ts` (o pídeselo a Claude Code), y Vercel publica solo cuando subes el cambio a GitHub.

**¿Cuánto cuesta?**
La plantilla no cuesta nada. El plan gratis de Vercel alcanza para empezar y solo pagas tu dominio.

**Algo no funciona.**
Corre `npm run revisar`: te dice qué falta. Si sigue sin funcionar, escríbele al equipo de Estrategas IA desde tu panel.

---

## Para Claude Code y para quien sepa de código

- Next.js 16 (App Router) con React 19. Corre con `npm install`, después `npm run dev` y abre `http://localhost:3000`.
- Lo que se configura está en `estratega.config.ts`. Las reglas para el agente están en `CLAUDE.md`.
- `precios-oficiales.ts` tiene los precios y el sitio oficial, y no se edita.
- `app/components/` y `app/lib/` son una copia de la página oficial de Estrategas IA. Si cambias eso, tu página deja de ser la oficial.
- Los videos de demostración están en `public/plantillas/v/`.
