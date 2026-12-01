# QA — websites · 2026-10-26

| Chequeo | Resultado |
|---|---|
| Build | |
| HTML con contenido sin JS (1 H1) | |
| Principal en title y H1 | |
| Cobertura keywords ≥ 80% | |
| copy_lint ≥ 85 · legibilidad | |
| 0 [CONFIRMAR] | |
| JSON-LD válido | |
| CTA visible 360×740 y 390×844 | |
| Consistencia visual con home | |

## Salidas de los scripts

### 01/12/2026 — precios y CTA consistentes con la home
- `kw_coverage.py --keywords seo/paginas/websites/keywords.md --geo Argentina out/services/websites/index.html`: 5 exactas + 1 parcial de 7 = 86 % ✅ · principal en title, H1 y primeras 100 palabras · 1 H1.
- `copy_lint.py --brand "Somos Kosmos" --allow "Kosmos,SkyShot"`: ES 98/100, INFLESZ 72.0 ✅ · EN 100/100, Flesch 64.1 ✅.
- `kw_coverage.py` EN: sin lista EN en el plan; con `website design for small businesses / hand-coded websites / website cost` da 33 % ⛔ (la principal no está en el H1 EN). No se tocaron esos textos.
- "Cotizamos cada proyecto por alcance": 0 en ES y EN. Planes con "desde" y "50% al comenzar, 50% al entregar" visibles. JSON-LD FAQPage con los precios.
