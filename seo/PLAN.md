# Plan — Somos Kosmos · Home v4 (diseño de Coti)

> Fecha: 01/12/2026 · Preparado en el intake (claude.ai) · Aprobado por: Fede ([fecha])
> Este documento es la fuente de verdad del trabajo. Claude Code lo ejecuta sin preguntar.
> Reemplaza al plan de `kosmos/web-2026` (PR #1), que queda archivado en `seo/archivo/2026-10-web-2026/`.

## 1. Resumen
- Qué vamos a hacer: implementar en código la home v4 que diseñó Coti (Claude Design, export en
  `design/coti-v4/`), en español y en inglés, con el sistema visual nuevo (crema + verde) aplicado a
  todo el sitio, planes con precio "desde" y un formulario de brief que manda las consultas a n8n.
  Se respeta el diseño de Coti: loop de scroll, emojis nativos y animaciones de scroll en todos los
  navegadores. Único cambio de contenido pedido por Fede: el extra "Drone" pasa a ser "Automatizaciones".
- Para quién y para qué: pymes en general (decisión del 10/11, se mantiene). El inglés importa tanto
  como el español: es lo que va a ver un negocio turístico de Europa al que Fede le escriba.
  Objetivo: que quien entra entienda qué hace Kosmos y mande un brief.
- Resultado entregable: PR en la rama `kosmos/home-v4` con `/` y `/en/` nuevas, tokens nuevos
  aplicados a las páginas internas (sin rediseñarlas), formulario conectado y QA.

## 2. Tipo de trabajo y alcance
- Tipo: **A — rehacer una página existente** (la home), más un cambio de sistema visual global.
- Entra:
  - Home `/` y `/en/` según `design/coti-v4/Home-v4.dc.html`, adaptada a mobile.
  - Tokens nuevos (colores, tipografías, radios, sombras) en Tailwind + `globals.css`, aplicados a
    todo el sitio. Páginas internas (`/services/*`, `/project/*`, `/brief`, `/privacidad`, `/en/*`):
    solo lo necesario para que se vean coherentes y legibles con los colores nuevos. Nada de rediseño.
  - Componente de formulario de brief (home y `/brief/`), POST a webhook de n8n.
  - Animaciones de la v4 portadas a componentes cliente, con plan B sin animación.
  - Emojis del hero y del footer como los puso Coti (caracteres nativos).
  - Loop de scroll de la v4 con la regla de §6.
  - Actualización de `/privacidad/` por el formulario.
  - Header y footer nuevos según la v4.
- No entra (backlog): rediseño de servicios y casos (Coti los manda después) · página "muro de
  casos" (`design/coti-v4/Casos.dc.html`) · migración de hosting a Cloudflare Pages · workflow de
  n8n del formulario (se arma aparte en claude.ai) · GA4 · blog.
- Repo · rama · hosting: `somoskosmos/SomosKosmos` · `kosmos/home-v4` · **GitHub Pages**, export
  estático (`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`). No cambia.
  - Base: la rama sale de `kosmos/web-2026` (Next.js, PR #1 sin mergear) y el PR va **contra `main`**.
    Ese PR incluye la migración del PR #1 y lo reemplaza: Fede cierra el #1 al mergear este.

## 3. Diagnóstico express (sobre el diseño v4 y el PR #1)
| Área | Estado | Hallazgo principal | Impacto |
|---|---|---|---|
| SEO on-page | ⚠️ | El H1 de la v4 ("Hacemos webs que traen clientes.") no tiene keyword; la v4 está pensada como una página sola, sin enlaces a las páginas de servicio | medio |
| Técnico | ⚠️ | El diseño duplica el hero en el footer (dos H1 si se copia tal cual); las animaciones de scroll usan `animation-timeline`, que no anda en todos los navegadores ("mejor en Chrome"); el loop de `requestAnimationFrame` nunca se pausa | alto |
| Copy | ⚠️ | Buena base y en la voz de la marca; placeholders sin datos (métricas, testimonios, plazos, tiempo de respuesta); FAQ "¿Trabajan fuera de Argentina?" contradice el foco en Europa | medio |
| UX / conversión | ⚠️ | Un CTA claro ("Iniciar un proyecto" → brief); el formulario no está conectado a nada; no hay versión mobile; "Nosotros" no tiene sección | alto |
| Marca | ⚠️ | Paleta nueva (crema #F7F6F3 + verde #95E84B) distinta al PR #1 (oscuro #222222 + #6FE23C). Decidido: va la v4 en todo el sitio | alto |

## 4. Pasos que va a ejecutar Claude Code
1. Preparar rama, archivar el `seo/` anterior, escribir los archivos de este plan, build de referencia.
2. Sistema visual: tokens nuevos, fuentes con `next/font` (Syne 600/700/800, Space Grotesk 400/500/700),
   header y footer nuevos. Revisar todas las páginas internas en 360 y 1280 y corregir contraste.
3. Home ES: secciones en el orden de §5, contenido estático en el HTML, animaciones como componentes
   cliente, formulario, metadata y JSON-LD.
4. Home EN (`/en/`): mismo diseño, copy escrito en inglés (no traducción literal).
5. `/brief/` usa el mismo formulario. `/privacidad/` actualizada.
6. QA (§10), capturas 360×740 y 1280×800 de `/`, `/en/` y una página interna de cada tipo.
7. PR con resumen, QA, decisiones tomadas y pendientes (`[CONFIRMAR]`) con el mensaje para Coti/Fede.

## 5. Páginas
| Orden | URL | Acción | Keyword principal | Vol. | Persona | Schema | Veredicto SERP |
|---|---|---|---|---|---|---|---|
| 1 | `/` | reescribir | diseño web y SEO para pymes | s/d | pyme que necesita web nueva o rehacer la suya | Organization + ProfessionalService (ya existen) + FAQPage | La home de una agencia chica no va a rankear por la genérica: su trabajo es convertir el tráfico de marca y de prospección. El SEO de volumen va por `/services/websites/` |
| 2 | `/en/` | reescribir | web design and SEO for small businesses | s/d | negocio turístico o pyme de Europa que llega por un mail de Fede | ídem, `inLanguage: en` | ídem |
| 3 | `/brief/` | ajustar | — | — | — | — | — |
| 4 | `/privacidad/` | ajustar | — | — | — | — | — |
| — | resto de páginas | ajustar solo estilos | — | — | — | — | — |

### home — detalle
- Intención: navegacional/comercial (quien busca la marca o llega desde un mail o una recomendación).
- Cluster: ver `seo/paginas/home/keywords.md`.
- H1: conservar el titular de Coti y sumar la keyword sin romper el diseño. Recomendado: el chip
  "diseño web + SEO/GEO" pasa a ser parte del H1 visualmente separado
  (`<h1><span class="chip">Diseño web y SEO para pymes</span> Hacemos webs que traen clientes.</h1>`)
  o equivalente. Decidilo y registralo.
- Title sugerido: "Diseño web y SEO para pymes — Somos Kosmos" (≤ 60 caracteres).
  EN: "Web design and SEO for small businesses — Somos Kosmos".
- Estructura (orden de la v4; los textos de la v4 son la base del copy):
  1. **Hero** con los 8 emojis-enlace (👩🏻 email · ⛵ Casos · 🧉 Nosotros · 👱🏻‍♂️ Instagram ·
     💻 Planes · 🐕 LinkedIn · 🌊 Servicios · ☀️ Contacto), como caracteres de emoji nativos (igual
     que en el diseño), y los comentarios tipo cursor.
     Cada emoji es un `<a>` real con nombre accesible. "Nosotros" → ancla al manifiesto (no hay sección
     propia). Instagram y LinkedIn: `[CONFIRMAR: URL]`; sin URL, ese emoji no es enlace.
  2. **Marquee de marcas**: un solo set en el DOM para lectores de pantalla (el duplicado del loop
     visual con `aria-hidden`). Sin H3 por logo.
  3. **Manifiesto** con el texto que se pinta al scrollear y los 3 pilares.
  4. **Planes** (tarjetas apiladas). Precios "desde" en euros (lista v1, decisión de Fede 01/12):
     - Esencial — 1 página — **desde 650 €**
     - Completo — **de 4 a 5 páginas** (la v4 dice "4 a 6"; se alinea con la lista de precios, donde
       6 o más páginas es otro paquete) — **desde 1.100 €** — recomendado
     - A medida — tienda, reservas, funciones — **desde 1.900 €** — CTA "Pedir propuesta"
     - Plan mensual — **desde 300 €/mes** — contenido del servicio Base (§ Hechos en `00-contexto.md`)
     - "[X] revisiones" → "2 a 3 rondas de ajustes". "[X] semanas" → `[CONFIRMAR: semanas por plan]`.
     - Los CTA de cada plan llevan al formulario con el plan ya elegido en el select.
     - El recuadro de la derecha de cada tarjeta (en la v4 dice "[mockup esencial]", etc.) se llena con
       capturas reales de webs de Kosmos que ya están en el repo, una por plan, dentro del marco de
       navegador de la v4. Si no hay una que corresponda, el marco queda sin texto. Nunca "[mockup …]".
     - Los precios viven en un solo archivo de contenido (`content/plans.ts` o similar) con un
       `showPrices: true` para poder apagarlos en una línea.
  5. **Extras** (scroll horizontal): Branding → enlaza a `/services/branding/`; Kit de redes →
     `/services/content-motion/`; **(3) Automatizaciones** (reemplaza a Drone, pedido de Fede):
     mismo formato que las otras tarjetas, texto desde los hechos de `00-contexto.md` (bots de
     WhatsApp, flujos en n8n, integraciones; en redes: "Tu negocio funcionando solo"), animación con
     emojis del mismo estilo que Coti (por ejemplo ⚙️ ⚡ 💬), enlaza a `/services/systems-automation/`; "¿Necesitás algo más?" → formulario. Los "placeholder animado ·
     reemplazar por video" quedan como animación CSS simple hasta que Coti mande los videos
     (`[CONFIRMAR: videos de extras]`), sin el texto "placeholder" visible.
  6. **Casos**: MareBoats y Nude destacados + lista (The Red Guild, Calmo, Security Alliance,
     Órbita), enlazando a `/project/<slug>/`. Usar las imágenes de mayor resolución que ya están en el
     repo; las del export son de 800 px. Métricas: sin dato confirmado, se muestra el tipo de trabajo
     ("web + SEO/GEO"), nunca "[MÉTRICA]". "Ver todos los proyectos" → primera página de casos o
     ancla, lo que exista.
  7. **Cómo trabajamos**: 4 pasos. Días por paso: `[CONFIRMAR]`; sin dato, se omite el número.
  8. **Testimonios**: el componente solo se renderiza si hay al menos un testimonio confirmado en el
     archivo de contenido. Hoy no hay ninguno → la sección no aparece. `[CONFIRMAR: testimonio de
     MareBoats]`.
  9. **FAQ** (con `FAQPage`): ver respuestas con fuente en `00-contexto.md`. La pregunta "¿Trabajan
     fuera de Argentina?" pasa a "¿Trabajan con negocios de otros países?".
  10. **Contacto**: formulario (Nombre, Email, ¿Qué necesitás?: Esencial/Completo/A medida/No sé
      todavía, más un campo opcional "Contanos un poco" y un honeypot oculto). "Te respondemos en
      [X horas]" → `[CONFIRMAR: tiempo de respuesta]`; sin dato, se omite la frase.
  11. **Footer + loop** como en la v4: el wordmark grande, los emojis que vuelven a su lugar y el hero
      repetido que empalma con el principio. El hero repetido es decorativo para buscadores y lectores
      de pantalla (`aria-hidden`, `data-nosnippet`, sin H1, sin enlaces enfocables), así no hay
      contenido duplicado. Enlaces a las 4 páginas de servicio, casos, privacidad y email antes del loop.
- CTA principal: "Iniciar un proyecto" (header) / "Enviar brief" (formulario). Microcopy bajo el
  botón: qué pasa después (te escribimos y te mandamos el link para una llamada de 20 min).
- Formulario: `POST` JSON a `process.env.NEXT_PUBLIC_BRIEF_WEBHOOK_URL` con
  `{name, email, plan, message, locale, page, utm_*}`. Si la variable no está definida o el POST falla:
  abrir `mailto:hello@somoskosmos.com` con el contenido prellenado. Estado de éxito con el link de
  Calendly (`SITE.calendlyUrl`). En `deploy.yml`, pasar `NEXT_PUBLIC_BRIEF_WEBHOOK_URL:
  ${{ vars.BRIEF_WEBHOOK_URL }}` al build. Si existe `window.gtag`, disparar `generate_lead`.

## 6. Decisiones tomadas
| Decisión | Elección | Quién / cuándo |
|---|---|---|
| Paleta | La de la v4 (crema + verde #95E84B + rosa, azul, naranja) en todo el sitio | Fede, 01/12 |
| Mercado e idiomas | Pymes en general; ES y EN igual de completos | Fede, 01/12 |
| Contacto | Formulario → webhook de n8n → CRM de Notion; Calendly en la respuesta | Fede, 01/12 |
| Precios | "Desde" con la lista v1 en euros (cambia la decisión del 30/11 de no publicarlos) | Fede, 01/12 |
| Loop de scroll | Se mantiene (es parte del diseño). Regla: en la primera visita, arriba de todo no se puede ir para atrás (scroll normal); al llegar al final, empalma con el principio como en la v4; **después de esa primera vuelta** (guardado en `sessionStorage`), subir estando arriba de todo lleva al final. Con `prefers-reduced-motion` el scroll no se mueve solo | Fede, 01/12 |
| Emojis | Los de Coti: caracteres nativos. Cada sistema los dibuja a su manera (en Mac/iPhone, los de Apple; en Windows y Android cambian). Los de Apple no se pueden usar como imágenes (son de Apple) | Fede, 01/12 |
| Animaciones de scroll | Implementadas en JavaScript para que anden igual en todos los navegadores (Chrome, Safari, Firefox), reproduciendo los mismos keyframes y rangos del CSS de Coti. Se calculan solo para lo que está en pantalla. Sin JS, el contenido se ve completo y quieto. `prefers-reduced-motion` desactiva todo. El loop de física se pausa cuando el hero y el footer no están en pantalla | Fede/Claude, 01/12 |
| Extras | Drone sale; entra Automatizaciones | Fede, 01/12 |
| PR #1 | No se mergea aparte: la rama sale de `kosmos/web-2026` y el PR nuevo va contra `main` y lo reemplaza | Fede, 01/12 |
| Mobile | Lo propone Claude Code siguiendo la v4; sin física de mouse; Coti lo revisa en el PR | Claude (intake), 01/12 |
| Hosting | Sigue GitHub Pages; Cloudflare Pages queda para otro PR | Claude (intake), 01/12 |

## 7. Restricciones
- URLs que NO se cambian: todas las del PR #1 (`/`, `/en/`, `/services/*`, `/en/services/*`,
  `/project/*`, `/brief/`, `/privacidad/`).
- URLs que cambian: ninguna.
- Contenido existente que se conserva: textos de `/services/*`, `/project/*` y sus versiones EN.
- No tocar: `public/CNAME`, el dominio, la configuración de export.
- Nada de stock, testimonios inventados, métricas inventadas ni "placeholder" visible en el HTML final.
- Prácticas descartadas: prometer posiciones en Google o que una IA te cite.

## 8. Supuestos
- El texto de la v4 es la base del copy; se ajusta solo para SEO, claridad y datos confirmados.
- "Nosotros" apunta al manifiesto hasta que haya una sección o página.
- Plan mensual = servicio Base de la lista v1.
- El webhook de n8n todavía no existe: el formulario cae al `mailto:` hasta que se configure la variable.

## 9. Pendientes → `[CONFIRMAR]`
| Dato | Dónde impacta | Quién | Estado |
|---|---|---|---|
| Semanas por plan | Planes, FAQ | Fede/Coti | ⬜ |
| Días por paso del proceso | Cómo trabajamos | Fede/Coti | ⬜ |
| Tiempo de respuesta a un brief | Contacto | Fede | ⬜ |
| URLs de Instagram y LinkedIn | Hero, footer, `sameAs` | Fede | ⬜ |
| Testimonio de MareBoats (frase, nombre, cargo) | Testimonios | Nikola | ⬜ |
| Métricas de casos (MareBoats, Nude) | Casos | Fede | ⬜ |
| ¿El costo de hosting está incluido? ¿El cliente puede editar la web? | FAQ | Fede/Coti | ⬜ |
| Base publicable (ciudad o "remoto") | FAQ, schema | Fede | ⬜ |
| Videos de extras | Extras | Coti | ⬜ |
| Versión mobile y revisión visual | Toda la home | Coti | ⬜ (en el PR) |
| URL del webhook de n8n | Formulario | Fede/Claude | ⬜ |

## 10. Criterios de terminado
- `npm run build` OK (TS estricto), export estático en `out/`.
- El HTML de `out/index.html` y `out/en/index.html` contiene todo el texto de la home sin JS.
- 1 solo H1 por página. Sin "[CONFIRMAR", "[X", "[PRECIO", "[MÉTRICA" ni "placeholder" en `out/`.
- `kw_coverage.py` ✅ y `copy_lint.py` ✅ en ES y EN.
- JSON-LD válido (Organization, ProfessionalService, FAQPage).
- CTA visible en 360×740 sin scroll (botón del header o del hero).
- Con JS desactivado: la página se lee completa. Con `prefers-reduced-motion`: sin animaciones.
- Loop: probado en las tres situaciones (primera visita arriba, llegada al final, subir después de la
  primera vuelta) en Chrome y en WebKit (Safari). Sin errores en consola.
- **Fidelidad con el diseño:** capturas lado a lado del diseño de Coti y del build en 1440×900, en las
  mismas posiciones de scroll (hero, manifiesto a mitad, cada tarjeta de planes, extras, casos, FAQ,
  contacto, footer/loop), revisadas y corregidas hasta que coincidan en layout, colores, tipografías,
  tamaños y animaciones. Diferencias que quedan, justificadas en `seo/ESTADO.md`.
- Lighthouse mobile en `/`: Performance ≥ 85, Accessibility ≥ 95, CLS < 0.1.
- Contraste AA en todas las páginas internas con los colores nuevos.
- Formulario: éxito con el webhook simulado, caída a `mailto:` sin variable, honeypot funcionando.
- PR abierto con capturas; nada mergeado.

## 11. Después del merge
- Configurar `BRIEF_WEBHOOK_URL` en las variables del repo y probar un envío real.
- Reenviar el sitemap en Search Console. Instalar GA4 con `generate_lead` como evento clave.
- Coti manda servicios y casos → nuevo intake.
