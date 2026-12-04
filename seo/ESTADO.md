# Estado — Somos Kosmos · Home v4

Plan: `seo/PLAN.md` (01/12/2026). Rama: `kosmos/home-v4` (desde `kosmos/web-2026` @ d4aca64). PR contra `main`.
Plan anterior (PR #1) archivado en `seo/archivo/2026-10-web-2026/`.
Claude Code (modo ejecución de kosmos-web) retoma desde el primer ⬜.

## Pasos
| # | Paso | Estado | Notas |
|---|---|---|---|
| 1 | Preparación + build de referencia | ✅ | ver Baseline |
| 2 | Sistema visual v4 (tokens, fuentes, header, footer, páginas internas) | ✅ | b5741c6 |
| 3 | Home ES `/` | ✅ | kw_coverage 100 % · copy_lint 99/100 |
| 4 | Home EN `/en/` | ✅ | kw_coverage 100 % · copy_lint 100/100 |
| 5 | `/brief/` + `/privacidad/` | ✅ | |
| 6 | QA técnico (PLAN §10) | ✅ | `seo/paginas/home/qa.md` |
| 7 | Verificación visual contra el diseño de Coti | ✅ | 3 rondas · `seo/capturas/home-v4/` |
| 8 | PR | ✅ | #2 contra `main` (reemplaza al #1). Nada mergeado. |

## Páginas (PLAN §5)
| Orden | URL | Acción | Contenido | Implementada | QA | Hechos OK |
|---|---|---|---|---|---|---|
| 1 | `/` | reescribir | ✅ | ✅ | ✅ | ⬜ |
| 2 | `/en/` | reescribir | ✅ | ✅ | ✅ | ⬜ |
| 3 | `/brief/` | ajustar | ✅ | ✅ | ✅ | — |
| 4 | `/privacidad/` | ajustar | ✅ | ✅ | ✅ | — |
| — | resto (`/services/*`, `/project/*`, `/en/services/*`) | solo estilos | — | ✅ | ✅ | — |

Estados: ⬜ pendiente · 🟡 en curso · ✅ hecho · ⛔ bloqueado

## Baseline (01/12/2026)
- `npm install` OK. `npm run build` OK (Next 14.2.33): 28 páginas estáticas, First Load JS 101 kB en
  la home, sin errores ni warnings de TS. `postbuild` marca 5 páginas EN con `lang="en"`.
- `origin` apuntado a `https://github.com/somoskosmos/SomosKosmos.git`; `kosmos/web-2026` ya estaba
  al día con `origin/kosmos/web-2026`.

## Decisiones (tomadas sin consultar, reversibles)
| Decisión | Motivo |
|---|---|
| H1 = `Diseño web y SEO para pymes: Hacemos webs que traen clientes.` La keyword va en un `<span>` dentro del H1 que en escritorio ocupa el lugar de la etiqueta "diseño web + SEO/GEO" de la v4 (abajo a la izquierda, mismo tamaño) y en mobile es un chip verde arriba del titular. Los ":" son `sr-only` | Keyword en el H1 sin tocar el titular ni el layout de Coti (PLAN §5 pedía decidirlo) |
| Anclas: manifiesto = `#nosotros` (emoji 🧉 "Nosotros"); extras = `#servicios` (nav "Servicios" y emoji 🌊); en EN `#about`, `#services`, `#plans`, `#work`, `#process`, `#faq`, `#contact` | En la v4 el manifiesto tenía `id="servicios"` y "Nosotros" no tenía destino; así cada enlace lleva a lo que dice |
| Etiquetas que siguen al cursor (badge): las de la v4, salvo 🧉 "nosotros", 🌊 "servicios" (era "desde Hvar") y ☀️ "contacto" (era "extras") | Que el badge coincida con el destino del enlace; "desde Hvar" afirmaba una ubicación sin fuente |
| 👱🏻‍♂️ (Instagram) y 🐕 (LinkedIn) no son enlaces y no muestran la píldora del footer | Sin URL confirmada (PLAN §9) |
| Select del formulario con una opción más: "Plan mensual" | El CTA "Sumarlo →" del plan mensual tiene que preseleccionar algo que exista |
| Capturas en el marco de los planes: Esencial = Fede García, Completo = DeltaRowing, A medida = Pancito (tiene pedidos), Plan mensual = ETHperience. Sin texto que diga que se hicieron con ese plan | PLAN §5.4: capturas reales del repo, una por plan |
| Burbuja de los casos destacados (donde la v4 tenía `[MÉTRICA]`): el rubro ("paseos en barco en Hvar, Croacia", "cuidado natural de la piel"); abajo, nombre + tipo de trabajo como en la v4 | Sin métricas confirmadas; los rubros salen de `content/projects.ts` |
| "Ver todos los proyectos →" va a `/project/security-alliance/` (primer caso; cada caso enlaza al siguiente) | No existe página índice de casos (el muro de casos es backlog) |
| Extra (3) Automatizaciones: animación de un mensaje que entra (💬), se procesa (⚙️ girando, ⚡ que viaja) y sale la respuesta (✅ "reservado ✔") | Reemplaza a Drone (pedido de Fede) con emojis del mismo estilo |
| Las tarjetas de extras son enlaces enteros a su página de servicio | Enlaces internos a `/services/*` sin agregar botones que no están en el diseño |
| Testimonios: la sección no se renderiza (`content/testimonials.ts` vacío). El bowl de FAQ toma el color crema (invisible) | PLAN §5.8 |
| FAQ: respuestas con fuente en `00-contexto.md`; "¿Puedo editar la web yo?" responde con lo confirmado (código, sin constructores; plan mensual 1 h/mes) sin decir sí o no; "¿Incluye dominio y hosting?" sin decir si el costo está incluido | Esos dos datos están `[CONFIRMAR]` |
| Contacto: "Te respondemos en [X horas]" se omitió | `[CONFIRMAR: tiempo de respuesta]` |
| Pilar (3): "Posicionamiento en Google y en IA desde el día uno: SEO técnico y GEO para Google, ChatGPT, Gemini y Perplexity." (más largo que el de la v4) | Keyword del cluster (`posicionamiento en google y en ia`) donde lee natural |
| Manifiesto: el HTML trae palabras enteras y el navegador las parte en letras para pintarlas | Con un span por letra, extractores simples (y el linter) leen "T e n e r w e b"; así buscadores e IA leen el texto limpio y el efecto es el mismo |
| Sin JS o con `prefers-reduced-motion`: el hero no es sticky, los emojis quedan quietos en el hero, planes en columna con `position: sticky`, extras con scroll horizontal nativo, sin loop (la copia del hero no se muestra) | PLAN §6 (contenido completo y quieto) |
| Formulario sin JS: `action="mailto:"` con `enctype="text/plain"` | Último recurso para que el brief salga igual |
| `/brief/`: el formulario reemplaza a los botones de Calendly/email (que quedan como enlace de email y como paso siguiente en la respuesta). Se sacaron las tarjetas "Cómo te podemos escuchar" y el bloque final; queda la lista "Qué conviene traer" | El canal de conversión es el brief (Fede 01/12) |
| `/privacidad/`: suma el formulario (n8n Cloud + Notion, finalidad: responder la consulta) y la caída a email; quita "esta web no tiene formularios" | PLAN §5 / 00-contexto |
| Wordmark del footer en mobile: 12.5vw (la v4 tiene mínimo 80 px y a 360 px se corta) | Que "kosmos." entre entero a 360 px |

## Decisiones de mobile (para que Coti las revise)
No hay diseño mobile en la v4. Lo que propuse (< 768 px):
- **Header**: logo + EN + CTA ("Iniciar proyecto"); la navegación central se oculta. CTA visible a 360 px.
- **Hero**: alto de pantalla (`100svh`, mínimo 600 px). Los 8 emojis a 92 px en dos filas arriba del titular,
  inclinados como en la v4. Sin física de mouse: flotan solos y se abren hacia los costados al scrollear,
  igual que en escritorio. Se ven 2 comentarios (Coti y Fede) quietos con la burbuja que aparece y desaparece;
  el de "cliente" se oculta. Titular a 13.4vw (2–4 líneas), keyword como chip verde arriba.
- **Manifiesto**: texto a 31 px alineado a la izquierda, chip y bajada en columna; se pinta igual al scrollear.
- **Planes**: tarjetas en columna (logo/precio arriba, captura abajo a 170 px) que se apilan con `position: sticky`.
- **Extras**: carrusel horizontal nativo con snap (84vw por tarjeta), texto "Deslizá →".
- **Casos**: destacados a 380 px de alto, lista en 1 columna.
- **Proceso, FAQ, contacto**: columna; formulario a todo el ancho.
- **Footer**: wordmark a 12.5vw; enlaces en dos o tres líneas. **Loop activo** (también con el dedo: después de
  la primera vuelta, tirar hacia abajo estando arriba lleva al final).

## Checkpoints de la skill (resúmenes)
- **Home ES — SERP y competencia**: sin búsqueda nueva; se usa el veredicto del plan (la home convierte marca y
  prospección; el volumen va por `/services/websites/`).
- **Home ES — encabezados**: H1 (keyword + titular de Coti) · H2 sr-only "Planes de diseño web" · H2 extras
  "Y si te hace falta, lo sumamos." · H2 casos · H2 proceso · H2 FAQ · H2 contacto. H3: pilares, planes, extras, pasos.
- **Home ES — cobertura** (`kw_coverage.py`, keywords ES de `keywords.md`): 3 exactas + 2 parciales de 5 = 100 %;
  principal en title, H1 y primeras 100 palabras; 0 inserciones forzadas. ✅
- **Home ES — copy** (`copy_lint.py --lang es`): 99/100, INFLESZ 75.9. Señales que quedan: "increíble" y
  "perfecta" (copy de Coti, se conserva) y la lista de detalles del plan mensual. ✅
- **Home EN — copy escrito en inglés** (no traducción): titular "Websites that bring in customers." (la versión
  larga "We build websites…" ocupaba 3 líneas y se montaba con los emojis); mismos precios en euros (`From €650`).
  Keywords EN de `keywords.md`: 4/4 exactas = 100 %, principal en title/H1 ✅. `copy_lint --lang en`: 100/100,
  Flesch 75 ✅. Señal: "amazing" (equivalente de "increíble" de Coti).

## Verificación visual (PLAN §10)
Diseño servido en :4401 y build en :4400, Playwright en `/tmp/kosmos-qa`, 1440×900, 15 posiciones de scroll
(hero, manifiesto al empezar y a mitad, las 4 tarjetas de planes, extras al principio/mitad/final, casos,
lista de casos, proceso, FAQ, contacto, footer, empalme del loop). Capturas en `seo/capturas/home-v4/`.
- **Ronda 1**: coinciden hero, emojis, header, planes, casos, FAQ, footer y loop. Diferencias corregidas:
  (a) el manifiesto cortaba distinto las líneas (palabras sin `inline-block`); (b) "Automatizaciones" no entraba
  en su tarjeta y empujaba la animación encima de la tarjeta (4); (c) los pasos del proceso medían 240 px en vez de
  296 (la v4 usa `content-box` y `line-height: normal`), lo que adelantaba su animación `rise`.
- **Ronda 2**: (a), (b) y (c) coinciden con el diseño. Mobile: "¿Hablamos?" desbordaba a 360 px → 13vw.
- **Ronda 3** (final, la que está en el repo): sin diferencias fuera de las aceptadas.
- **WebKit (Safari)**: las 15 posiciones del build en WebKit son iguales a Chromium (planes apilados, track
  horizontal, manifiesto que se pinta, `rise`/`up`/`zoom`, wordmark, loop). `webkit/*.webp`.
- **Mobile**: tiras 390×844 (Chromium) y 360×740 (WebKit) en `mobile/`.
- **Páginas** (PLAN §4.6): `/`, `/en/`, `/services/websites/`, `/project/mareboats/`, `/brief/`, `/privacidad/` a 360×740 y 1280×800 en `paginas/`.
- **Contraste** de las internas: Lighthouse accesibilidad 100 y `color-contrast` OK en `/services/*` (4), `/en/services/websites/`, `/project/mareboats/`, `/project/calmo/`, `/brief/`, `/privacidad/`.

## Diferencias con el diseño de Coti que quedan
| Dónde | Diferencia | Motivo |
|---|---|---|
| Hero | La etiqueta de abajo a la izquierda dice "Diseño web y SEO para pymes" (es parte del H1) en vez de "diseño web + SEO/GEO" | Keyword en el H1 (PLAN §5) |
| Manifiesto | Pilar (3) con una línea más | Keyword `posicionamiento en google y en ia` |
| Planes | Precios, "de 4 a 5 páginas", "2 a 3 rondas de ajustes", sin semanas; capturas reales en el marco | PLAN §5.4 |
| Extras | Automatizaciones en vez de Drone; sin la etiqueta "placeholder animado" | PLAN §5.5 |
| Casos | La burbuja muestra el rubro, no una métrica | Sin métricas confirmadas |
| Proceso | Sin "[X días]" | `[CONFIRMAR]` |
| Testimonios | La sección no está | Sin testimonios confirmados |
| FAQ | "¿Trabajan con negocios de otros países?"; respuestas completas | PLAN §5.9 |
| Contacto | Sin "Te respondemos en [X horas]"; campo "Contanos un poco" y microcopy bajo el botón (el formulario es ~150 px más alto) | PLAN §5.10 |
| Footer | Enlaces a servicios, casos, privacidad y email debajo de la línea (~80 px más) | PLAN §5.11 |
| Loop | La copia del hero no tiene H1 (es un `<p>` con el mismo estilo); 👱🏻‍♂️ y 🐕 sin píldora | PLAN §5.11 / sin URLs |
| Header | La franja transparente del header no bloquea clics (en la v4 sí) | Bug de la v4: tapaba enlaces debajo |

## Corrección antes del merge (01/12/2026, pedido de Fede)
- `/services/websites/` y `/en/services/websites/`: el bloque "Inversión" muestra los 4 planes con precio "desde" de la home (`components/sections/PlanPricing.tsx`, datos de `content/plans.ts`, respeta `showPrices`). Cada tarjeta lleva a `/brief/?plan=<id>` (el formulario preselecciona el plan). Se mantiene "Pago en transferencia: 50% al comenzar, 50% al entregar".
- FAQ "¿Cuánto cuesta una página web?" / "How much does it cost?": la respuesta se arma con los mismos precios (`priceSummary`), también en el JSON-LD. Nota del hero y descripción OG: "Planes desde 650 €" en vez de "cotizamos por alcance". Con `showPrices = false` vuelve el texto anterior.
- Todas las internas (ES y EN): el botón principal de `CtaRow` es "Iniciar un proyecto" / "Start a project" → `/brief/` (no hay `/en/brief/`); la llamada de 20 min pasa a botón secundario y el email queda como enlace debajo. Evento nuevo `brief_click`.
- Branding, contenido y automatizaciones siguen con "Cotizamos cada proyecto por alcance" (`<Pricing>` sin cambios).
- Scripts sobre el HTML construido: websites ES `kw_coverage.py --geo Argentina` 86 % ✅ (igual que antes; falta `página web para mi negocio`), `copy_lint.py` 98/100 ✅. Websites EN: `copy_lint.py` 100/100 ✅; `kw_coverage.py` no tiene lista EN en el plan; con una lista armada desde el title EN da 33 % ⛔ (el H1 EN no usa "website design for small businesses"), sin cambio de textos fuera de precios y CTA.
- 0 apariciones de "Cotizamos cada proyecto por alcance" en `out/services/websites/` y `out/en/services/websites/`. Sin scroll horizontal a 1440, 390 y 360.

## [CONFIRMAR] abiertos
Ver PLAN §9.

## Home v5 — 04/12/2026
Rama `kosmos/home-v5` desde `main` @ 64389cb. Export de Coti en `design/coti-v5/` (llegó el 04/12, después
de un primer intento bloqueado por falta del export). Lista de cambios por sección: `seo/v5-cambios.md`.

| # | Paso | Estado | Notas |
|---|---|---|---|
| 1 | Rama + build de referencia | ✅ | `npm ci` + `npm run build` OK, sin errores |
| 2 | Diff de diseño v4 → v5 | ✅ | `seo/v5-cambios.md` |
| 3 | Aplicar en `/` y `/en/` | ✅ | `content/home.ts`, `content/plans.ts`, `HomeV4.tsx`, `home.css`, `motion/*` |
| 4 | Choques con decisiones vigentes | ✅ | se mantiene la decisión; lista en "Para Coti" del PR |
| 5 | Mobile 360 px | ✅ | ver decisiones abajo |
| 6 | QA | ✅ | `seo/paginas/home/qa.md` § v5 |
| 7 | PR | ✅ | #3 contra `main`, sin merge |

### Decisiones v5 (tomadas sin consultar, reversibles)
| Decisión | Motivo |
|---|---|
| `#nosotros` / `#about` pasa a Quiénes somos; el manifiesto queda `#manifiesto` / `#manifesto` | Pedido de Fede: Quiénes somos es el destino del ancla. El emoji 🧉 "Nosotros" ya apuntaba ahí |
| No se porta el `zoom` global ni las unidades `--vw`/`--vh` del `fit()` de la v5 | A 1440 no cambia nada; en otros anchos rompe el zoom del navegador y el tamaño de texto del usuario |
| Fondo de puntos fijo solo en escritorio | En mobile `fixed` repinta en cada scroll e iOS lo ignora |
| FAQ sin testimonios: sin curva (el bowl crema sobre crema con puntos se vería como una mancha lisa) | La curva solo aparece si hay testimonios (`.bowl-dots`) |
| Botón del formulario "Iniciar un proyecto →" solo en la home | `/brief/` está fuera de alcance; prop `sendLabel` |
| "¿Cuánto cuesta?" responde con los 4 precios "desde" (`priceSummary`, igual que `/services/websites/`) | Lista v1; un solo origen de precios |
| Idiomas: sin el +25 % | Sin fuente en la lista v1 |
| Plan mensual: ítem "Versión Plus desde 550 €/mes" / "Plus version from €550/month" (se oculta con `showPrices = false`); sin "reseñas" | Fede, 02/12: Base 300 y Plus 550 se publican; reseñas no está en el Base |
| Home: el contenido (de la primera sección después del header hasta antes del footer) va en `<main>`, sin estilos | Pedido de Fede (04/12); landmark para lectores de pantalla. El footer y el hero repetido del loop quedan afuera |
| Texto de contacto: se mantiene "Somos Kosmos, una agencia chica de diseño web y SEO…" | Sin "[X horas]" queda la versión aprobada; además cubre `agencia de diseño web y seo` / `web design agency` (sin ella la cobertura EN caía a 75 %) |
| Mobile: los emojis salen de pantalla también con el avance del manifiesto | Con la regla v5 (salen al llegar los planes) quedaban encima de los 4 pilares a 360 px |
| La tarjeta del plan mensual de `/services/websites/` (ES y EN) muestra la misma bajada/lista nueva | Sale de `content/plans.ts`; único cambio fuera de la home |

### Diferencias con el diseño v5 que quedan
Las de la v4 (arriba) siguen. Además:
| Dónde | Diferencia | Motivo |
|---|---|---|
| Hero | Etiqueta "Diseño web y SEO para pymes" en vez de "diseño · marca · SEO/GEO" | Keyword en el H1 |
| Manifiesto | Pilar (3) con una línea más → la sección mide 1172 px en vez de 1148 | Keyword |
| Planes | A medida "Desde 1.900 €"; plan mensual con la lista del Base + Plus, "Sumarlo →" | Lista v1; `/plan-mensual/` no existe |
| FAQ | Textos de "idiomas", "otros países", "GEO", "después del lanzamiento", "tarda", "editar", "dominio" | Ver `seo/v5-cambios.md` |
| Contacto | Sin "[X horas]"; texto de la v4; campo "Contanos un poco" (+207 px de alto) | Decisiones vigentes |
| Otros anchos de escritorio | Sin zoom proporcional | Ver decisiones |
Alturas medidas a 1440×900 (diseño → build): planes 3304 → 3304, extras 3300 → 3300, casos 1490 → 1490,
quiénes somos 866 → 866, proceso 778 → 778, FAQ 1008 → 1008.
