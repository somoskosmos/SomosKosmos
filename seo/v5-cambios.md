# Home v5 de Coti — cambios contra la v4 (04/12/2026)

Fuente: `design/coti-v5/Home-v4.dc.html` (v5) contra `design/coti-v4/Home-v4.dc.html` (v4). Ver
`design/coti-v5/LEEME.md`. Capturas lado a lado: `design/coti-v5/Home-v5-standalone.html` servido con
`python3 -m http.server`, 1440×900, 15 posiciones de scroll (`seo/capturas/home-v5/`).

Leyenda: ✅ aplicado · ⚖️ aplicado con la decisión vigente (va a "Para Coti" en el PR) · ➖ no aplica (artefacto del export)

## Global
| Cambio v5 | Estado |
|---|---|
| Fondo de puntos en todo el wrapper crema (`.dots` con `background-attachment: fixed`): la trama sigue sin cortes por hero, marquee, Quiénes somos, Proceso, FAQ, footer y loop | ✅ en escritorio. En mobile la trama scrollea con la página (fixed repinta en cada scroll y iOS lo ignora) |
| `.chip` con `vertical-align: top` | ✅ |
| `fit()`: `zoom` en todo el documento a ≥ 1024 px (ancho/1440) y unidades `--vw`/`--vh` propias (alto tope 900 si la ventana pasa de 1600) | ⚖️ No se aplica. A 1440 px el zoom es 1 y no cambia nada. Escalar todo el documento con `zoom` cambia el tamaño de texto que elige el usuario, rompe el zoom del navegador y no se comporta igual en Firefox. Se mantienen `vw`/`vh` nativos |
| `viewBox` → `sc-camel-view-box`, `<select>` → `<sc-raw-select>`, assets por UUID, fuentes embebidas | ➖ Artefactos del export autocontenido |

## Hero (`#top`)
| Cambio v5 | Estado |
|---|---|
| Bajada: "Somos Kosmos. Diseñamos webs que se entienden, se ven como tu marca y aparecen en Google y en las IAs." (ancho 440 → 460) | ✅ ES · EN escrito en inglés |
| Etiqueta abajo a la izquierda: "diseño web + SEO/GEO" → "diseño · marca · SEO/GEO" | ⚖️ Sigue "Diseño web y SEO para pymes" (keyword del H1, decisión vigente) |

## Manifiesto (en la v4 era `#servicios`)
| Cambio v5 | Estado |
|---|---|
| Texto: "Una web linda no alcanza. Si no se entiende qué hacés, si no se parece a tu marca o si Google no la encuentra, no está haciendo su trabajo…" | ✅ ES · EN |
| Chip "manifiesto" centrado; la bajada pasa abajo del chip (+56 px) | ✅ (en mobile, a la izquierda como antes) |
| Sin `min-height: 860px`; padding 184/170 → 210 arriba / 0 abajo | ✅ |
| Pilares: de 3 a 4 columnas (ancho 900 → 1160). (1) nuevo texto; (2) nuevo "que se vea como vos"; (3) igual; (4) "que vuele" (era el 2) en naranja | ✅ (3) mantiene la versión con la keyword `posicionamiento en google y en ia` |
| La grilla de pilares: su `margin-top: 40px` colapsa con el del contenedor | ✅ (sacado el `padding-top: 40px` que sumábamos) |
| Ancla: el manifiesto deja de ser `#nosotros` | ✅ ahora `#manifiesto` / `#manifesto`; `#nosotros` / `#about` = Quiénes somos |

## Planes (`#planes`)
| Cambio v5 | Estado |
|---|---|
| Estructura: aire de 194 px (`.pgT`), pista de 3000 px, pila sticky centrada en la pantalla con el chip arriba, 110 px de aire al final (`.pgB`). Alto de tarjeta `--ch = min(100vh − 240px, 640px)` (820 px: `min(100vh − 200px, 720px)`) | ✅ |
| JS: el avance se mide por la posición de la pila dentro de la pista, entre `.pgT` y `.pgB` | ✅ `PlanStack.tsx` |
| Esencial: "Desde 650 €" | ✅ (ya estaba) |
| A medida: "Cotizamos por alcance" | ⚖️ Sigue "Desde 1.900 €" (lista v1) |
| Plan mensual: bajada "SEO y mantenimiento todo el año: contenido, ficha de Google, reseñas y cambios en tu web." | ⚖️ "SEO y mantenimiento todo el año: artículos, ficha de Google y cambios en tu web." (las reseñas no están en el plan Base de la lista v1) |
| Plan mensual: "Base desde 300 €/mes · Plus desde 550 €/mes · Informe mensual · Mínimo 6 meses" | ✅ Lista del Base + "Informe mensual" + "Versión Plus desde 550 €/mes" (Fede, 02/12: Base 300 y Plus 550 se publican). Con `showPrices = false` el ítem del Plus no aparece |
| Plan mensual: CTA "Ver el plan mensual →" a `/plan-mensual/` | ⚖️ Sigue "Sumarlo →" a `#contacto` (preselecciona "Plan mensual"). `/plan-mensual/` no existe y está fuera de alcance |
| `[X] revisiones · [X] semanas`, `[mockup …]` | ⚖️ Siguen "2 a 3 rondas de ajustes", sin semanas, capturas reales |

## Extras (`#servicios`)
| Cambio v5 | Estado |
|---|---|
| Padding 120/80 → 84/56 | ✅ |
| (3) sigue "Drone" en la v5 | ⚖️ Sigue Automatizaciones |

## Casos (`#casos`)
| Cambio v5 | Estado |
|---|---|
| Padding 140 → 98 | ✅ |
| `[MÉTRICA]` en la burbuja | ⚖️ Sigue el rubro |

## Quiénes somos (nuevo, `#nosotros`)
| Cambio v5 | Estado |
|---|---|
| Sección nueva entre Casos y Cómo trabajamos, con la curva (bowl) desde el negro de Casos. Chip "quiénes somos", H2 "Somos Coti y Fede. Diseño y código en el mismo equipo.", párrafo, dos tarjetas (avatar con inicial, nombre, rol) que suben con `rise` | ✅ ES · EN. Las tarjetas son `<li>` y las iniciales `aria-hidden` |
| "Trabajamos de forma remota con negocios de Europa y Latinoamérica." | ✅ (aprobada por Fede, 04/12) |

## Cómo trabajamos (`#proceso`)
| Cambio v5 | Estado |
|---|---|
| Deja de ser bowl (la curva ahora la tiene Quiénes somos); padding 0 24 140; chip con 24 px; H2 con 64 px abajo | ✅ |

## Testimonios
| Cambio v5 | Estado |
|---|---|
| Curva con la trama de puntos (`--pimg`) | ✅ (`.bowl-dots`), pero la sección sigue sin renderizarse: no hay testimonios confirmados |

## FAQ (`#preguntas`)
| Cambio v5 | Estado |
|---|---|
| Acordeón con `<details>`, primero abierto, `+`/`−`, respuesta a 8 px, `line-height: normal` | ✅ (ya era `<details>`; se igualaron medidas: filas de 102/73 px como en el diseño) |
| Orden nuevo: tarda · cuesta · paga · idiomas · otros países · GEO · editar · dominio · después | ✅ |
| Nueva "¿Cuánto cuesta?" | ✅ con los precios "desde" de la lista v1 (todos los planes; la v5 decía "A medida por alcance") |
| Nueva "¿La web puede estar en varios idiomas?" — "Sí. Cada idioma extra suma un 25% al precio de la web." | ⚖️ "Sí, como esta… El plan A medida ya incluye varios idiomas; si elegís otro plan, contanos cuáles necesitás y lo sumamos a la propuesta." El 25 % no está en la lista v1 |
| "¿Trabajan solo en Argentina?" | ⚖️ Sigue "¿Trabajan con negocios de otros países?", con la frase aprobada de Europa y Latinoamérica + MareBoats |
| "¿Cómo se paga?" 50/50 | ✅ (+ "en euros", lista v1) |
| "¿Qué es GEO?" — "…la puedan leer y te recomienden…" | ⚖️ Sigue la respuesta vigente (no promete que una IA te nombre) |
| "¿Puedo editar…?" / "¿Incluye dominio…?" `[Respuesta a confirmar]` | ⚖️ Siguen las respuestas con lo confirmado |
| "¿Qué pasa después…?" con "reseñas" | ⚖️ Sin reseñas (no están en el plan Base) |
| "¿Cuánto tarda?" `[X] semanas` | ⚖️ Sigue "Entre 2 y 6 semanas…" |

## Contacto (`#contacto`)
| Cambio v5 | Estado |
|---|---|
| Link nuevo "¿Preferís hablar? Agendá una llamada de 20 min →" (en la v5 `href="#"`) | ✅ a Calendly (`SITE.calendlyUrl`), nueva pestaña, evento `calendly_click` |
| Botón "Enviar brief →" → "Iniciar un proyecto →" | ✅ solo en la home (prop `sendLabel`); `/brief/` sigue "Enviar brief →" |
| Opción "Plan mensual" en el select | ✅ (ya estaba) |
| "Te respondemos en [X horas]" | ⚖️ Omitido (sin confirmar) |

## Footer y loop
| Cambio v5 | Estado |
|---|---|
| Footer, loop y marquee con la clase `.dots` | ✅ |
| Emojis: se rearman más tarde y más rápido al llegar al loop (`kk` desde el 35 % de la pantalla, curva 1.6) | ✅ |
| Emojis: se abren a los costados apenas el manifiesto se acerca a la línea de pintado (`pre`) y salen de pantalla cuando llegan los planes | ✅ escritorio. En mobile además salen con el avance del manifiesto (si no, quedaban encima de los 4 pilares) |
| Loop: 350 ms sin rueda ni arrastre después del salto de empalme | ✅ `ScrollLoop.tsx` |

## Otras mesas del export (fuera de alcance)
- `Casos-standalone.html` (plantilla de índice de casos), `Caso-Nude-standalone.html` y
  `Caso-MareBoats-standalone.html` (plantilla de caso): nuevas, intake aparte.
