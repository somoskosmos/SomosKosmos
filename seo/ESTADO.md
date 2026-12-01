# Estado — Somos Kosmos · Home v4

Plan: `seo/PLAN.md` (01/12/2026). Rama: `kosmos/home-v4` (desde `kosmos/web-2026` @ d4aca64). PR contra `main`.
Plan anterior (PR #1) archivado en `seo/archivo/2026-10-web-2026/`.
Claude Code (modo ejecución de kosmos-web) retoma desde el primer ⬜.

## Pasos
| # | Paso | Estado | Notas |
|---|---|---|---|
| 1 | Preparación + build de referencia | ✅ | ver Baseline |
| 2 | Sistema visual v4 (tokens, fuentes, header, footer, páginas internas) | ⬜ | |
| 3 | Home ES `/` | ⬜ | |
| 4 | Home EN `/en/` | ⬜ | |
| 5 | `/brief/` + `/privacidad/` | ⬜ | |
| 6 | QA técnico (PLAN §10) | ⬜ | |
| 7 | Verificación visual contra el diseño de Coti | ⬜ | |
| 8 | PR | ⬜ | |

## Páginas (PLAN §5)
| Orden | URL | Acción | Contenido | Implementada | QA | Hechos OK |
|---|---|---|---|---|---|---|
| 1 | `/` | reescribir | ⬜ | ⬜ | ⬜ | ⬜ |
| 2 | `/en/` | reescribir | ⬜ | ⬜ | ⬜ | ⬜ |
| 3 | `/brief/` | ajustar | ⬜ | ⬜ | ⬜ | — |
| 4 | `/privacidad/` | ajustar | ⬜ | ⬜ | ⬜ | — |
| — | resto (`/services/*`, `/project/*`, `/en/services/*`) | solo estilos | — | ⬜ | ⬜ | — |

Estados: ⬜ pendiente · 🟡 en curso · ✅ hecho · ⛔ bloqueado

## Baseline (01/12/2026)
- `npm install` OK. `npm run build` OK (Next 14.2.33): 28 páginas estáticas, First Load JS 101 kB en
  la home, sin errores ni warnings de TS. `postbuild` marca 5 páginas EN con `lang="en"`.
- `origin` apuntado a `https://github.com/somoskosmos/SomosKosmos.git`; `kosmos/web-2026` ya estaba
  al día con `origin/kosmos/web-2026`.

## Decisiones (tomadas sin consultar, reversibles)
| Decisión | Motivo |
|---|---|

## Decisiones de mobile (para que Coti las revise)

## Checkpoints de la skill (resúmenes)

## Diferencias con el diseño de Coti que quedan

## [CONFIRMAR] abiertos
Ver PLAN §9.
