# CLAUDE.md — somoskosmos.com

Sitio del estudio Somos Kosmos (Coti y Fede). Next.js 14 (App Router) + TypeScript estricto + Tailwind,
exportado como HTML estático (`output: 'export'`). Deploy: GitHub Pages con cada push a `main`.

## Stack y comandos
- `npm install` · `npm run dev` · `npm run build` (genera `out/`; `postbuild` pone `lang="en"` en `out/en/**`).
- Verificación antes de publicar: `bash scripts/verify.sh` (tiene que dar `VERIFY: PASS`).
- Sin acceso a Google Fonts (sandbox): exportar `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` con un mock local
  que devuelva CSS apuntando a woff2 locales (Syne y Space Grotesk siguen en el layout global).
- Build-id: `NEXT_PUBLIC_BUILD_ID` (commit corto, `next.config.mjs`), visible en el pie de la home.

## Mapa del código
| Qué | Dónde |
|---|---|
| Home ES / EN | `app/page.tsx`, `app/en/page.tsx` → `components/home/kosmos/HomeKosmos.tsx` |
| Textos de la home | `content/home-kosmos.ts` (casos y "nosotros" reutilizan `content/home.ts`) |
| Sistema de píxeles | `components/home/kosmos/pixel-engine.ts` (grilla ASCII + escenas) + `PixelStage.tsx` (canvas y scroll) |
| Efectos chicos | `components/home/kosmos/KosmosFx.tsx` (header sobre lo oscuro, relleno de títulos, texto barajado) |
| Estilos de la home | `components/home/kosmos/kosmos.css` (todo bajo `.ks`) |
| Home anterior (v5.1) | `components/home/HomeV4.tsx` + `content/home.ts` (sin uso en la home, se conserva) |
| Resto de páginas | `app/` (ES en la raíz, EN en `app/en/`), header/footer compartidos en `components/` |
| Casos | `content/projects.ts` → `app/project/[slug]` |
| Datos del negocio | `lib/site.ts` · precios en `content/plans.ts` |
| Plan SEO | `seo/` |

## Reglas
- Todo el texto va en el HTML (server components). Las animaciones son decorativas y el contenido se lee sin JS
  y con `prefers-reduced-motion`.
- Home: los píxeles son SIEMPRE cuadrados (`fillRect`); nunca círculos, arcos ni sprites redondos. Sin imaginería espacial.
- Home: lenguaje editorial (dic 2026, pedido de Coti): fondo claro #f7f7f7, escala contenida, todo en minúscula
  normal (nada de mayúsculas forzadas); la historia vive en una grilla oscura de celdas chicas (10 px, 8 px en mobile)
  con caracteres que titilan y ventanas negras con el texto. Las ilustraciones se mueven sutilmente y las ventanas
  aparecen y se van suave. Acento `--ks-accent` definido y sin usar hasta que Coti decida.
- Home: Google Sans Flex (todo el texto) + DM Mono (solo los caracteres de la grilla), autoalojadas en
  `components/home/kosmos/fonts/` (OFL), `display: swap`.
- Home: loader de entrada (`Loader.tsx` + `loader-exit.ts`): un píxel se multiplica y arma el logo mientras cargan las fuentes
  y la ilustración. Tapa pero no saca el texto del HTML, tiene un tope de 4,5 s y sin JS no aparece.
- Proyectos en blanco y negro que toman color al pasar el mouse (en pantallas táctiles, al llegar al centro).
- Copy: no mencionar "hecha en código", IA, ni que las webs se preparan para Google o las IAs; hablar del resultado.
  No sugerir que en temporada estamos ocupados. No inventar clientes, cifras ni precios: precios en `content/plans.ts`.
- No cambiar el header/footer compartidos para la home: la home tiene los suyos.
- Ramas que no son `main` no se publican: todo cambio va en un PR y lo revisa un founder.
