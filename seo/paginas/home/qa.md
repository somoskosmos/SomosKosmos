# QA — home v4 (`/` y `/en/`) · 01/12/2026

Build: `npm run build` OK (Next 14.2.33, TS estricto). Export estático en `out/`. Herramientas de QA
fuera del repo (`/tmp/kosmos-qa`: Playwright, Lighthouse 12, `serve` con gzip como GitHub Pages).

| Chequeo | `/` | `/en/` |
|---|---|---|
| Texto completo en el HTML sin JS | ✅ (navegador sin JS: se lee todo, nada en `opacity:0`) | ✅ |
| H1 | 1 · keyword + titular de Coti | 1 |
| Title / meta / canonical / hreflang (es-AR, en, x-default) / OG | ✅ | ✅ |
| JSON-LD | Organization, ProfessionalService, WebSite, BreadcrumbList, FAQPage (`inLanguage: es`) — JSON válido | ídem (`inLanguage: en`) |
| `kw_coverage.py` | 100 % (3 exactas + 2 parciales de 5), 0 forzadas ✅ | 100 % (4/4) ✅ |
| `copy_lint.py` | 99/100, INFLESZ 75.9 ✅ | 100/100, Flesch 75 ✅ |
| Sin `[CONFIRMAR`, `[X`, `[PRECIO`, `[MÉTRICA`, "placeholder" en `out/` | ✅ | ✅ |
| CTA visible a 360×740 sin scroll | ✅ "Iniciar proyecto" en el header | ✅ "Start a project" |
| `prefers-reduced-motion` | ✅ sin `html.motion`, 0 animaciones activas, sin loop | ✅ |
| Lighthouse mobile (con gzip) | Perf 97 · A11y 96 · BP 100 · SEO 100 · CLS 0 · LCP 2.6 s · TBT 0 ms | Perf 96 · A11y 96 · BP 100 · SEO 100 · CLS 0 |
| Peso | JS first load 106 kB (87 kB compartido) · total 421 KiB | ídem |
| Desborde horizontal a 360/390 (Chromium y WebKit) | ninguno | ninguno |
| Errores de consola (Chromium y WebKit) | ninguno | ninguno |

Notas:
- Lighthouse con el servidor de Python (sin compresión) da Performance 79; con gzip (como sirve GitHub
  Pages) 94–97. Se reporta el segundo porque es como se publica.
- El único fallo de accesibilidad es `color-contrast` en elementos de casos y contacto que, al medir, están a
  mitad de su animación de entrada (opacidad 0.3–0.9, bajo el pliegue). En reposo cumplen AA.

## Formulario
| Caso | Resultado |
|---|---|
| Webhook simulado (`NEXT_PUBLIC_BRIEF_WEBHOOK_URL=http://127.0.0.1:4402/hook`) | POST JSON `{name, email, plan, message, locale, page, utm_source}` recibido; estado "¡Listo! Recibimos tu brief." con el link de Calendly ✅ |
| CTA "Quiero este plan" de Completo | select en "completo" ✅ · `/brief/?plan=a-medida` → "a-medida" ✅ |
| Sin variable | abre `mailto:` con el brief prellenado; estado "Te abrimos tu correo…" ✅ |
| Webhook responde 500 | cae a `mailto:` ✅ |
| Honeypot completado | no hay request; muestra éxito ✅ |

## Loop (Chromium y WebKit, 1440×900 y 390×844)
| Situación | Resultado |
|---|---|
| Primera visita, arriba, rueda hacia arriba | no se mueve (scrollY 0), sin flag ✅ |
| Llegar al final | empalma con el principio (scrollY ≈ 420 tras seguir bajando), guarda `kosmos:lap` ✅ |
| Después de una vuelta, arriba, rueda hacia arriba | salta al final (scrollY ≈ 12.2k–13.8k) ✅ |
| reduced-motion | el loop no se monta y la copia del hero no se muestra ✅ |
Gesto táctil (tirar hacia abajo arriba de todo) implementado igual que en la v4; probado solo por código
(Playwright no simula bien el arrastre de scroll en WebKit).


## QA v5 (04/12/2026)
Herramientas fuera del repo (scratchpad: Playwright 1.65, Lighthouse, `serve` con gzip).

| Chequeo | `/` | `/en/` |
|---|---|---|
| `npm run build` | ✅ sin errores ni warnings | ✅ |
| Texto completo sin JS (Quiénes somos, 4 pilares, FAQ nuevas, link a la llamada) | ✅ | ✅ |
| H1 | 1 | 1 |
| Grep `[X`, `[CONFIRMAR`, `[MÉTRICA`, `[PRECIO`, `[mockup`, `[N]`, `[Respuesta`, `550 €`, `/plan-mensual/` en `out/**/*.html` | 0 | 0 |
| "placeholder" en `out/` | solo el atributo `placeholder=` del textarea y `::placeholder` del CSS | ídem |
| "Drone" en `out/` | 0 en la home; aparece en `/en/services/content-motion/` (página de servicio, ya estaba, fuera de alcance) | — |
| `kw_coverage.py` | 100 % (3 exactas + 2 parciales de 5), principal en title/H1/100 palabras ✅ | 100 % (4/4) ✅ |
| `copy_lint.py` | 99/100, INFLESZ 76.5 ✅ | 99/100, Flesch 75.0 ✅ |
| Lighthouse mobile | Perf 92 · A11y 95 · BP 100 · SEO 100 · CLS 0 · LCP 1.1 s | Perf 100 · A11y 95 · BP 100 · SEO 100 · CLS 0 |
| Desborde a 360 px (Chromium y WebKit) | ninguno | ninguno |
| Consola (Chromium y WebKit, 1440 y 360) | sin errores | sin errores |

A11y 95: fallan `color-contrast` (elementos de casos y contacto medidos a mitad de su animación de entrada,
igual que en producción) y `landmark-one-main` (la home no tiene `<main>`; también en producción, pendiente).

### Loop (Chromium y WebKit, 1440×900 y 390×844)
| Situación | Resultado |
|---|---|
| Primera visita, arriba, rueda hacia arriba | scrollY 0, sin flag ✅ |
| Llegar al final | empalma (scrollY ≈ 500), guarda `kosmos:lap` ✅ |
| Después de una vuelta, arriba, rueda hacia arriba | salta al final (13.5k–14.4k) ✅ |
| Nuevo v5: rueda hacia arriba dentro de los 350 ms posteriores al empalme | no se mueve (1–2 px); pasado el bloqueo, salta al final ✅ |
| reduced-motion | sin `html.motion`, loop oculto ✅ |

### Formulario
| Caso | Resultado |
|---|---|
| Webhook simulado (`NEXT_PUBLIC_BRIEF_WEBHOOK_URL=http://127.0.0.1:4503/hook`), CTA "Sumarlo →" | select en "mensual"; POST `{name, email, plan: "mensual", message, locale, page}`; "¡Listo! Recibimos tu brief." ✅ |
| Sin variable | abre `mailto:` con el brief; "Te abrimos tu correo con el brief listo." ✅ |
| Botón | home "Iniciar un proyecto →"; `/brief/` sigue "Enviar brief →" ✅ |
Honeypot sin cambios de código (probado en la v4).

### Capturas (`seo/capturas/home-v5/`)
- `diseno-vs-build/`: v5 de Coti (izquierda) vs build (derecha), 15 posiciones a 1440×900.
- `antes-despues/`: producción (izquierda) vs build (derecha), mismas posiciones.
- `chromium-vs-webkit/`: planes, Quiénes somos, FAQ, loop.
- `mobile/`: tiras 360×740 de `/` y `/en/` en Chromium y WebKit.

### Ajustes del 04/12 (Plus + `<main>`)
- `content/plans.ts`: "Versión Plus desde 550 €/mes" / "Plus version from €550/month" en el plan mensual (home y
  `/services/websites/`). Con `showPrices = false` (probado con un build temporal): 0 apariciones en `/`, `/en/` y
  `/services/websites/`.
- Home ES y EN: un `<main>` desde `#top` hasta `#contacto` / `#contact`; header antes, footer y loop después.
- Build OK · 1 H1 y 1 `<main>` por página · grep de placeholders en `out/**/*.html` = 0.
- Loop (Chromium y WebKit, 1440 y 390) y bloqueo de 350 ms: mismos valores que antes del cambio.
- Animaciones: 15 posiciones a 1440×900 contra las capturas previas: offsets de sección idénticos; SSIM 1.000 en
  pilares, Quiénes somos, proceso, FAQ y contacto; 0.98–0.999 en hero, manifiesto, planes, extras, casos, footer y loop
  (emojis que flotan según el tiempo y el ítem nuevo del Plus). Sin errores de consola.
- Lighthouse mobile: `/` Perf 100 · **A11y 96** · BP 100 · SEO 100 · CLS 0 · LCP 1.1 s; `/en/` Perf 100 · A11y 96 · BP 100 · SEO 100 · CLS 0.
  `landmark-one-main` pasa; sigue solo `color-contrast` (elementos a mitad de su animación de entrada).


## QA v5.1 (04/12/2026) — home, muro de casos y plantilla de caso
Herramientas fuera del build: `seo/home-v5.1/qa-tools/` (Playwright 1.65: Chromium 159 y WebKit 27.2; Lighthouse 12; `serve` con gzip).

### Build y HTML
| Chequeo | Resultado |
|---|---|
| `npm run build` (TS estricto) | ✅ 41 páginas (28 de antes + `/project/`, `/en/project/` y 11 casos en EN), sin errores ni warnings |
| URLs existentes | ✅ todas siguen (diff de `out/` contra el build de `main`: solo altas) |
| Grep en `out/**/*.html`: `[X`, `[PRECIO`, `[MÉTRICA`, `[CONFIRMAR`, `placeholder`, `1.900`, `1,900`, `/plan-mensual`, `[mockup` | ✅ 0 en todos |
| Grep en todo `out/` | "[X" solo en el polyfill minificado de Next (código); "placeholder" solo en el JS de React y en el CSS de Tailwind (código del framework, no texto) |
| "Drone" | solo en `/en/services/content-motion/` (página de servicio que ya existía, fuera de alcance) |
| Un solo H1 | ✅ en las 41 páginas (los 280 HTML extra de `out/project/<caso>/<tema>/` y `out/topic/` son redirects `noindex` de `public/`, sin cambios) |
| JSON-LD | ✅ JSON válido en todas. Home: Organization, ProfessionalService, WebSite, BreadcrumbList, FAQPage (6 preguntas). Muro: BreadcrumbList + CollectionPage/ItemList. Caso: BreadcrumbList + CreativeWork |
| Sitemap | 36 URLs (+ `/project/`, `/en/project/` y los 11 casos en EN) |
| Sin JS | ✅ `/`, `/en/`, `/project/`, `/project/nude/`, `/en/project/mareboats/`: ningún texto oculto (el muro muestra H1, contador y la grilla de casos) |
| `prefers-reduced-motion` | ✅ sin `html.motion`, 0 animaciones corriendo, sin loop; el muro muestra la grilla (sin WebGL) |

### Keywords y copy (sobre el HTML construido)
| Página | `kw_coverage.py` | `copy_lint.py` |
|---|---|---|
| `/` | 100 % (3 exactas + 1 parcial de 4, con `posicionamiento en google y en ia` descartada; 80 % antes del descarte), principal en title ✓, H1 ✗, 100 primeras palabras ✗ → **⛔** por la principal fuera del H1 | 94/100, INFLESZ 74.9 ✅ |
| `/en/` | 100 % (4/4), principal en title ✓, H1 ✗ → **⛔** por la principal fuera del H1 | 98/100, Flesch 75.3 ✅ |
| `/project/` · `/project/nude/` · `/en/project/nude/` | — | 97 · 97 · 92 ✅ (legibilidad EN 39.6: texto del sitio anterior, sin reescribir) |
El H1 es el texto que fijó Fede para la v5.1 y no lleva la principal: el ⛔ queda justificado y no se tocó el H1.
`posicionamiento en google y en ia` se descartó con motivo en `keywords.md`. Las señales que marca `copy_lint` en ES
("CTA vago: Contacto / Enviar") son textos de los mockups, decorativos.

### Fidelidad (1440×900, mismas posiciones de scroll)
`seo/capturas/home-v5.1/diseno-vs-build/` (18 posiciones: hero, emojis abriéndose, manifiesto a mitad, pilares,
las 4 tarjetas de planes, extras inicio/mitad/final, casos, Quiénes somos, proceso, FAQ, contacto, footer, loop).
- Ronda 1: coinciden hero, emojis, manifiesto, pilares, planes, extras, casos, Quiénes somos, contacto y loop.
  Corregido: (a) el H1 salía en Syne (heredaba el estilo global de `h1`; en el diseño es Space Grotesk) y cortaba
  distinto; (b) los textos de los pasos y las respuestas de la FAQ heredaban los 18 px nuevos (en el diseño, 16).
- Ronda 2: sin diferencias fuera de las justificadas en `seo/ESTADO.md`.
- Casos: `seo/capturas/home-v5.1/casos/` (Nude y MareBoats contra sus mesas, 8 posiciones cada uno; muro con WebGL,
  ficha abierta y versión sin JS). Corregido: textos del header invisibles en la página oscura, hero centrado en
  vertical (la mesa arranca a 170 px) y ancho de párrafo (la mesa usa `content-box`: 1180 px).
- WebKit: `chromium-vs-webkit/` — iguales (el diagrama orbital, en otro punto de su giro).

### Mobile
| Página | 390×844 (Chromium) | 360×740 (WebKit) |
|---|---|---|
| `/`, `/en/` | CTA del header visible (14–49 px), sin desborde | ídem |
| `/project/`, `/en/project/` | ídem | ídem |
| `/project/nude/`, `/en/project/mareboats/` | ídem (las tarjetas de "Más casos" son un carrusel horizontal a propósito) | ídem |
Corregido: el wordmark del hero no entraba a 360 px; "MareBoats" en el H1 del caso desbordaba a 360 px.
Capturas en `seo/capturas/home-v5.1/mobile/`.

### Loop (Chromium y WebKit)
| Situación | Chromium 1440 | WebKit 1440 | WebKit 390 |
|---|---|---|---|
| Primera visita, arriba, rueda hacia arriba | no se mueve, sin flag ✅ | ✅ | ✅ |
| Llegar al final | empalma (y 223), guarda `kosmos:lap` ✅ | empalma (y 0) ✅ | ✅ |
| Después de una vuelta, arriba, rueda hacia arriba | salta al final (y 13 565) ✅ | ✅ (y 13 623) | ✅ (y 12 734) |
En la primera corrida la tercera situación fallaba: el salto al final disparaba el avance nuevo al empalme y volvía
arriba. Corregido (`ScrollLoop.tsx`) y vuelto a probar. Errores de consola: 0 en Chromium y WebKit, en todas las páginas.

### Formulario
CTA de planes → `#contacto` con el plan elegido: "Ver el plan mensual →" → `mensual`, "Pedir propuesta →" → `a-medida`,
"Quiero este plan →" → `completo` (ES y EN) ✅. La lógica de envío (webhook n8n con caída a `mailto:`) no cambió.

### Lighthouse mobile
| Página | Perf | A11y | SEO | CLS | LCP |
|---|---|---|---|---|---|
| `/` | 91 ✅ | 96 ✅ | 100 | 0 ✅ | 2.6 s |
| `/en/` | 94 | 96 | 100 | 0 | 2.5 s |
| `/project/` | 93–96 (una corrida dio 72) | 100 | 100 | 0.026 | 2.6–2.7 s |
| `/en/project/` | 88–96 | 100 | 100 | 0.026 | 2.6–3.8 s |
| `/project/nude/` · `/en/project/nude/` · `/project/security-alliance/` · `/project/skyshot/` | 98 · 98 · 98 · 89 | 100 · 100 · 100 · 100 | 100 | 0 | 2.3–3.8 s |
Contraste AA: ✅ en todas las páginas nuevas (Lighthouse `color-contrast` OK). En la home, `color-contrast` marca las
tarjetas de casos y el contacto medidos a mitad de su animación de entrada (opacidad parcial); en reposo cumplen AA
(igual que en el PR #2).
