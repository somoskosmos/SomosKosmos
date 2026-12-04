# Home v5.1 de Coti — cambios contra la v5 (04/12/2026)

Fuente: `design/coti-v5.1/Home-v5.1.dc.html` (v5.1) contra `design/coti-v5/Home-v4.dc.html` (v5, base del PR #3).
Método: diff normalizado (una etiqueta por línea, letras del manifiesto y del wordmark colapsadas) + diff del
texto visible. Ver `design/coti-v5.1/LEEME.md`.

Render del diseño para comparar: el `.dc.html` no tiene standalone, así que se desempaquetó el bundle de
`design/coti-v5/Home-v5-standalone.html` (runtime `support.js`, React, fuentes embebidas) y se sirvió la v5.1
con ese mismo runtime: `/_blob/<id>` → `design/coti-v4/assets/<id>.jpg`, Google Fonts → las mismas woff2
embebidas. Mismo harness para `Casos`, `Caso-Nude` y `Caso-MareBoats` (sus standalone, con React local).

Leyenda: ✅ se aplica · ⚖️ se aplica con una decisión de Fede/vigente (ver ESTADO.md) · ➖ artefacto del export, no aplica

## Global
| # | Cambio v5.1 | Estado |
|---|---|---|
| G1 | Tamaño base del wrapper 16 → 18 px | ✅ |
| G2 | `.lbl` 14 → 16 px | ✅ |
| G3 | `.chip` 14 → 15 px | ✅ |
| G4 | `.obj` (emojis) sin `will-change: transform` | ✅ |
| G5 | `.wipe` (círculo de color al tocar un emoji) pasa adentro de `#top` con `z-index: 0` (antes fijo arriba de todo, z 14) | ✅ |
| G6 | `@media (prefers-reduced-motion: reduce) { * { animation: none } }` | ✅ (ya lo cumplíamos con `html.motion`; se suma igual para las animaciones CSS nuevas) |
| G7 | Fuentes por `<link>` a Google Fonts en vez de embebidas; `viewBox` normal; `<select>` normal | ➖ |

## Hero (`#top`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| H1 | Alto del hero 860 px → `max(640px, 100vh)` (también el loop) | ✅ |
| H2 | Emojis: `top` = `90px + f × --sp`, con `--sp = max(0, 100vh − 830px)` y f = .45 / .95 / .15 / .7 / 1 / .25 / .85 / 0 (antes 190/260/170/220/280/180/250/150 fijos) | ✅ |
| H3 | Etiquetas que siguen al cursor: 👱🏻‍♂️ "Fede · código + SEO" → "Fede · desarrollo + SEO"; 🌊 "desde Hvar" → "trabajamos remoto" | ✅ 👱🏻‍♂️. ⚖️ 🌊 sigue "servicios" (decisión vigente: la etiqueta coincide con el destino del enlace, `#servicios`) |
| H4 | Wordmark gigante "somos kosmos." letra por letra (`.kl`, Syne 800, `clamp(72px, 15vw, 240px)`, line-height .85): entrada `klin` escalonada (60 ms por letra), ola `klw` (4 s, desfase 120 ms) y `scale 1.12` al pasar el mouse. El punto final verde con borde. Decorativo: texto accesible `.sr` "Somos Kosmos." y letras `aria-hidden` | ✅ + `color: var(--kc)` al hover (Coti define `--kc` por letra pero no lo usa; el pedido es "con colores") |
| H5 | H1 nuevo, chico (estilo `.lbl`, 500, máx. 440 px, abajo a la izquierda): "Estudio de diseño web, branding y SEO. Tu web, tu marca y tu visibilidad, resueltas por un mismo equipo." Desaparecen "Hacemos webs que traen clientes." y la bajada "Somos Kosmos. Diseñamos webs…" | ✅ ES · EN escrito en inglés. Title y meta ajustados |
| H6 | Fila de abajo en grilla `1fr auto 1fr`: H1 · "scrolleá ↓" (centro) · "diseño · desarrollo · SEO/GEO" (derecha). En ≤ 820 px, una columna alineada a la izquierda | ✅ |
| H7 | Cursores: c1 a `left 22% / top 118px`, c2 a `left 49% / top 150px`, c3 a `left 70% / top 104px` | ✅ |
| H8 | Cursores c1 y c2: el nombre ("Coti", "Fede") pasa a rol que cambia cada 5 s por CSS: c1 Diseño → Desarrollo → PM, c2 SEO → Negocio | ✅ ES · EN (Design → Development → PM, SEO → Business) |
| H9 | Comentarios de cursor | ✅ + `data-nosnippet` (ya eran `aria-hidden`) |

## Manifiesto (`#manifiesto`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| M1 | Texto: "La IA puede hacer una web en minutos, pero no puede conocerte. Nosotros la usamos como herramienta, nunca como atajo. Webs y marcas con carácter, hechas por personas." ("hechas por personas." en verde, sin cortar) | ✅ ES · EN |
| M2 | Tipografía `73 → 100 × --m`, line-height 1.05 → 1, ancho 1066 → 1240 × --m (máx. 78 → 88vw), `text-wrap: balance` | ✅ |
| M3 | Pilar (2) "que tu marca se vea profesional": "Logo, colores y estilo que la gente reconoce en tu web, en tus redes y en todo lo que mostrás. Si tu marca no está diseñada o todavía no tenés branding, también te ayudamos con eso." | ✅ |
| M4 | Pilar (3) "que te encuentren": "Trabajamos el SEO de tu web desde el día uno para que aparezcas en los buscadores cuando alguien busca lo que hacés." | ✅ (reemplaza la versión con la keyword `posicionamiento en google y en ia`, ver ESTADO.md) |
| M5 | Pilar (4) "que vuele": "Sin plantillas: diseñada desde cero para tu negocio. Rápida, se ve perfecta en celular, tablet y compu, y es única." | ✅ |
| M6 | JS: al volver del loop las letras se despintan (`litN = 0`) | ✅ |

## Planes (`#planes`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| P1 | Alto de tarjeta `--ch = max(420px, min(100vh − 200px, 760px))` (antes `min(100vh − 240px, 640px)`) | ✅ |
| P2 | `.pc-txt` 15 → 17 px, máx. 340 → 380 px | ✅ |
| P3 | Detalles: "SEO/GEO técnico" → "SEO" en Esencial, Completo y A medida | ✅ |
| P4 | Mockups animados en CSS dentro del marco (`.mk`, `aria-hidden`): Esencial = página que scrollea; Completo = pestañas Inicio / Servicio 1 / Servicio 2 / Contacto que cambian de vista; A medida = calendario "Reservá tu fecha" con cursor, clic y "Reserva confirmada ✓"; Plan mensual = "Informe mensual" con barras que crecen, chips "Ficha de Google ✓ · Web al día ✓ · Nuevo artículo ✓" y burbuja "★★★★★ nueva reseña" | ✅ reemplazan a las capturas de clientes. + `data-nosnippet`. ES · EN |
| P5 | Completo: "de 4 a 6 páginas", "Desde [PRECIO]" | ⚖️ "de 4 a 5 páginas", "Desde 1.100 €" (Fede) |
| P6 | A medida: "Cotizamos por alcance" sin precio | ✅ (Fede: también en EN, FAQ, `priceSummary` y `/services/websites/`) |
| P7 | Plan mensual: bajada "SEO y mantenimiento todo el año: contenido, ficha de Google, reseñas y cambios en tu web." · "Base desde 300 €/mes · Plus desde 550 €/mes · Informe mensual · Mínimo 6 meses" | ✅ (Fede: Base 300, Plus 550, mínimo 6 meses) |
| P8 | Plan mensual: "Ver el plan mensual →" a `/plan-mensual/` | ⚖️ Texto de Coti, pero lleva al formulario con "Plan mensual" elegido (Fede: `/plan-mensual/` no existe) |
| P9 | `[X] revisiones · [X] semanas` | ⚖️ "2 a 3 rondas de ajustes", sin semanas (decisión vigente) |

## Extras (`#servicios`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| X1 | Sale Drone (3); "otra cosa" pasa a ser (3) | ⚖️ Se mantiene Automatizaciones como (3) con la estética de la v5.1; "otra cosa" queda (4) (Fede) |
| X2 | Alto de las tarjetas `max(380px, min(600px, 100vh − 300px))` (antes 560 fijos) | ✅ |
| X3 | Chat de la tarjeta de Automatizaciones | ✅ `aria-hidden` (ya estaba) + `data-nosnippet` |
| X4 | Etiqueta "placeholder animado · reemplazar por video" | ➖ nunca se publicó |

## Casos (`#casos`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| C1 | MareBoats: "web + SEO/GEO" → "web + SEO" | ✅ |
| C2 | `[MÉTRICA]` en la burbuja | ⚖️ Sigue el rubro (decisión vigente) |
| C3 | "Ver todos los proyectos →" | ✅ al muro de casos nuevo (`/project/`, `/en/project/`) |

## Quiénes somos (`#nosotros` / `#about`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| Q1 | H2 "Un solo equipo para todo lo que tu web necesita." | ✅ ES · EN |
| Q2 | Texto: "Fundamos Kosmos para que tu web no quede a medias entre una agencia que diseña, otra que programa y otra que la posiciona. Diseño, experiencia de usuario, desarrollo y SEO trabajan juntos desde el primer día hasta el lanzamiento. Trabajamos de forma remota con negocios de Europa y Latinoamérica." (columna 560 → 520 px base) | ✅ |
| Q3 | Salen las tarjetas de Coti y Fede; entra el diagrama orbital (`role="img"` con aria-label "El equipo de Kosmos reúne diseño, UX/UI, desarrollo, SEO y GEO"): anillo con borde, anillo punteado interno que gira al revés (24 s) con dos lunas, centro verde "kosmos / un equipo" que flota, y 5 píldoras (Diseño, UX/UI, Desarrollo, SEO, GEO) que orbitan (36 s) sin rotar el texto; entra con `zoom` al scrollear | ✅ |

## Cómo trabajamos
| # | Cambio v5.1 | Estado |
|---|---|---|
| W1 | Paso 03: "La construimos en código…" → "La construimos a medida, rápida y optimizada." | ✅ |
| W2 | `[X días]` | ⚖️ Sigue omitido |

## Testimonios
Sin cambios de diseño. ⚖️ La sección sigue sin renderizarse (sin testimonios confirmados).

## FAQ (`#preguntas`)
| # | Cambio v5.1 | Estado |
|---|---|---|
| F1 | Sale "¿Qué es GEO?" | ✅ |
| F2 | "¿Puedo editar la web yo?" → "¿Puedo hacer cambios después?" — "Sí. Con el plan mensual incluimos cambios en tu web todos los meses, así la tenés siempre al día sin tener que tocar nada." | ✅ |
| F3 | Resto de textos de Coti (v5, sin cambios en la v5.1): cuesta · paga · idiomas (+25 %) · "¿Trabajan solo en Argentina?" · después del lanzamiento | ✅ (Fede: textos de Coti) |
| F4 | "¿Cuánto tarda?" y "¿Incluye dominio y hosting?" sin respuesta confirmada | ⚖️ Se omiten (Fede). FAQPage solo con las 6 que quedan |

## Contacto
Sin cambios en la v5.1. "Te respondemos en [X horas]" sigue omitido.

## Footer y loop
| # | Cambio v5.1 | Estado |
|---|---|---|
| L1 | Wordmark grande `#wm` oculto; padding del footer 110/40 → 20/0 | ✅ en la home (las internas conservan el wordmark: fuera de alcance) |
| L2 | Línea del footer "Diseño web + SEO/GEO…" → "Diseño web + SEO…" | ✅ |
| L3 | El loop repite el hero nuevo (wordmark + fila) y el marquee | ✅ decorativo: `aria-hidden`, `data-nosnippet`, `inert`, sin enlaces enfocables |
| L4 | Emojis al llegar al footer: ya no se dispersan con píldoras; bajan con el hero repetido y quedan "estacionados" abajo de la pantalla (escala .8, balanceo leve) hasta que el loop los acomoda. Las píldoras del footer (`.otag`) ya no aparecen | ✅ |
| L5 | Empalme: cuando el loop pasa el 25 % de la pantalla bajando, la página avanza sola hasta el empalme; al empalmar salta a 0, bloquea la rueda 900 ms (antes 350) y despinta el manifiesto | ✅ con la regla de sessionStorage intacta (primera visita: subir arriba no hace nada; después de una vuelta, lleva al final) |
| L6 | `foot` se activa cuando el contacto sale por arriba de `100vh − 40px` (antes 30 % de la pantalla) | ✅ |

## Otras mesas
- `Casos-standalone.html` (muro de casos) → página nueva `/project/` y `/en/project/`.
- `Caso-Nude-standalone.html` (plantilla) → `/project/<slug>/` (11 casos) y `/en/project/<slug>/` (nuevas).
- `Caso-MareBoats-standalone.html` → referencia de la plantilla con otro cliente.
