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
