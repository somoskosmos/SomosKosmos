# CLAUDE.md — somoskosmos.com

Sitio del estudio Somos Kosmos. Next.js 14 (App Router) + TypeScript + Tailwind, export estático
(`out/`), publicado en GitHub Pages con cada push a `main`. Detalles de build y estructura: `README.md`.

Trabajan dos personas, cada una con su Claude:

- **Fede** (cofundador): SEO, código e infraestructura. Dueño de los archivos SEO.
- **Coti** (cofundadora, diseño UX/UI, no técnica): cambia la estética del sitio. Habla en español
  rioplatense y no sabe de código: explicale todo en términos visuales, sin jerga.

## Reglas para cualquier sesión

1. **Nunca push a `main`, nunca force push, nunca mergear sin que la persona lo pida.** Todo cambio va
   en una rama nueva y termina en un PR contra `main`.
2. **Nada se publica sin PR.** Mergear un PR a `main` = publicarlo en somoskosmos.com (~3 min).
3. Antes de abrir el PR: `npm ci` (si hace falta) y `npm run build` sin errores.
4. Antes de abrir el PR, correr la guardia SEO local (ver abajo) y arreglar lo que marque.
5. Mobile-first. Respetar `prefers-reduced-motion`. Sin JS la página se tiene que ver completa.

## Modo diseño (los pedidos de Coti)

Si el pedido empieza con **MODO DISEÑO**, o viene de Coti, o es un cambio de estética:

### Qué podés tocar libremente
- `components/**` (salvo los tres de la lista protegida), incluidos `*.css` de componentes
- `app/globals.css`, `tailwind.config.ts`, `postcss.config.js`
- `lib/motion/**` (animaciones)
- Imágenes y videos en `public/` (no los `.html`)
- `design/**` (exports de Claude Design)

### Qué NO podés tocar (archivos SEO protegidos, los revisa Fede)
La lista exacta está en `.github/CODEOWNERS`. En resumen: `app/**` salvo `globals.css` (metadata,
schema, FAQ), `content/**` (textos, títulos, H1, meta), `lib/**` salvo `lib/motion/`,
`components/JsonLd.tsx`, `components/case/casePage.tsx`,
`public/**/*.html`, `public/CNAME`, `robots`, `sitemap`, `manifest.json`, `next.config.mjs`,
`package*.json`, `scripts/`, `seo/`, `.github/`, `.claude/`, este `CLAUDE.md`.

Si el pedido de Coti **solo se puede hacer tocando uno de esos archivos** (por ejemplo, cambiar un
texto o un título):
- Hacelo igual, pero en un PR aparte y avisale en una línea: "Este cambio toca textos o SEO, así que
  lo tiene que aprobar Fede antes de publicarse. Ya le quedó el pedido en el PR."
- Nunca cambies title, meta description, canonical, hreflang, JSON-LD, sitemap ni robots en modo diseño.

### Lo que no se puede romper aunque sea "solo estética"
- **Exactamente un `<h1>` por página, con el mismo texto.** Si cambiás un título visual, cambiá el
  estilo, no la etiqueta. Un título decorativo nuevo va en `<p>`, `<span>` o `<h2>`, nunca en `<h1>`.
- Todo `<img>` lleva `alt` (descriptivo; `alt=""` solo si es decorativa).
- No ocultar texto con `display:none` para "limpiar" el diseño si ese texto está en el HTML por SEO
  (el hero repetido del loop de scroll ya va oculto a propósito: no tocarlo).
- No borrar páginas ni cambiar rutas.
- Paleta de marca: crema `#F7F6F3`, texto `#212121`, verde `#95E84B`, rosa `#ED7BF5`, azul `#6BAAF8`,
  naranja `#EF7652`. Tipografías: Syne (títulos) y Space Grotesk (texto). Si Coti pide otra cosa, se hace.

### Flujo
1. Rama nueva: `coti/<tema-corto>` (ej. `coti/botones-redondeados`).
2. Hacé el cambio. Si Coti mandó una captura o un export de Claude Design, comparalo lado a lado.
3. `npm run build` y guardia SEO local:
   ```bash
   git fetch origin main --depth=1 && git worktree add -f /tmp/kosmos-main FETCH_HEAD
   (cd /tmp/kosmos-main && npm ci --silent && npm run build --silent)
   node scripts/seo-guard.mjs snapshot /tmp/kosmos-main/out /tmp/base.json
   npm run build --silent
   node scripts/seo-guard.mjs snapshot out /tmp/pr.json
   node scripts/seo-guard.mjs compare /tmp/base.json /tmp/pr.json
   ```
   Si marca ❌, arreglalo antes de seguir.
4. Commit en español, claro ("Botones con esquinas redondeadas en toda la home"), push de la rama y PR
   contra `main` con un resumen visual de qué cambió (qué se ve distinto, en qué páginas).
5. Respondele a Coti con **tres cosas, nada más**:
   - Qué cambiaste, en una o dos frases visuales.
   - El link del PR. La vista previa aparece como comentario de Cloudflare en el PR a los ~2 min.
   - Si puede publicarlo sola ("Cuando los checks estén en verde y te guste la vista previa, apretá
     **Merge pull request** en el link y se publica") o si necesita a Fede ("Este toca SEO: lo aprueba Fede").
6. Si Coti pide ajustes sobre el mismo cambio, seguí en la misma rama y el mismo PR.

## Guardia SEO en CI

`.github/workflows/seo-guard.yml` corre en cada PR:
- **seo-guard**: compara el HTML exportado del PR contra el de `main` página por página. Falla si
  aparece un problema nuevo (sin title/description/canonical, ≠1 H1, imagen sin alt, JSON-LD roto,
  noindex, página borrada sin redirección) o si un PR que no toca archivos SEO cambió title, description, H1, schema,
  canonical, hreflang, sitemap o robots.
- **lighthouse**: SEO ≥ 95 bloquea; accesibilidad y performance avisan (`lighthouserc.json`).

`main` exige que pasen los dos checks y, si el PR toca algo de `.github/CODEOWNERS`, la aprobación de Fede.

## Stack y comandos (home nueva)
- `npm install` · `npm run dev` · `npm run build` (genera `out/`; `postbuild` pone `lang="en"` en `out/en/**`).
- Verificación antes de publicar: `bash scripts/verify.sh` (tiene que dar `VERIFY: PASS`).
- Todas las fuentes están en el repo (`next/font/local`): el build no depende de Google Fonts.
- Build-id: `NEXT_PUBLIC_BUILD_ID` (commit corto, `next.config.mjs`), visible en el pie de la home.

## Mapa del código
| Qué | Dónde |
|---|---|
| Home ES / EN | `app/page.tsx`, `app/en/page.tsx` → `components/home/kosmos/HomeKosmos.tsx` |
| Textos de la home | `content/home-kosmos.ts` (casos y "nosotros" reutilizan `content/home.ts`) |
| Sistema de píxeles | `components/home/kosmos/pixel-engine.ts` (grilla ASCII + escenas) + `PixelStage.tsx` (canvas y scroll) |
| Logo en módulos | `components/home/kosmos/logo.ts` (lo usan header, loader y la escena 04; en celular la 04 va en dos líneas: kos / mos.) |
| Efectos chicos | `components/home/kosmos/KosmosFx.tsx` (header sobre lo oscuro, relleno de títulos, texto barajado) |
| Estilos de la home | `components/home/kosmos/kosmos.css` (todo bajo `.ks`) |
| Home anterior (v5.1) | `components/home/HomeV4.tsx` + `content/home.ts` (sin uso en la home, se conserva) |
| Resto de páginas | `app/` (ES en la raíz, EN en `app/en/`), header/footer compartidos en `components/` |
| Casos | `content/projects.ts` → `app/project/[slug]` |
| Páginas de servicio | textos `content/services-kosmos.ts` · SEO `lib/service-seo.ts` · diseño `components/service/` (el contacto es el mismo en todas) |
| Formulario, privacidad y 404 | armazón y estilos en `components/page/` (`KosmosPage`, `PageHero`). `/project/` y `/en/project/` redirigen a la sección Proyectos de la home (`public/**/project/index.html`) |
| Careers | textos `content/careers.ts` · diseño `components/page/CareersPage.tsx` · ilustración `components/service/service-art.ts` (`team`) |
| Datos del negocio | `lib/site.ts` · precios en `content/plans.ts` |
| Plan SEO | `seo/` |

## Reglas de la home nueva

La home (y los casos que usan su estilo) tiene paleta y tipografías propias, pedidas por Coti: para esas páginas vale
lo de acá. La paleta y las tipografías de "Modo diseño" siguen valiendo para el resto del sitio.

- Todo el texto va en el HTML (server components). Las animaciones son decorativas y el contenido se lee sin JS
  y con `prefers-reduced-motion`.
- Retícula (dic 2026, pedido de Coti, toda la web): 12 columnas con `--pad` (margen), `--gut` y `--col`, definidos en
  `kosmos.css`. Márgenes: 112 px o 8vw en compu, 64 en tablet, 24–32 en celular. No achicarlos.
- Ilustraciones de hero (dic 2026, pedido de Coti, todas las páginas): mismo ancho de píxel que la primera pantalla de la
  home (`--cell`), nunca agrandado. Para llenar la pantalla se dibuja más, no se escala: ocupan toda su zona y salen al
  corte, sin espacios vacíos (ver `components/service/service-art.ts`).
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
- Idioma (decisión de Fede y Coti, dic 2026): home y casos eligen idioma solos (`LangAuto.tsx`): español para quien está en
  un país de habla hispana según su zona horaria, inglés para el resto. No sacar las tres excepciones: la elección manual
  con el botón ES/EN, quien llega desde un buscador (ve la página que abrió) y los robots de Google (si se los redirige,
  la home en español sale del índice). Cada idioma mantiene su URL y sus `hreflang` (`lib/urls.ts`).
- No cambiar el header/footer compartidos para la home: la home tiene los suyos.
- Ramas que no son `main` no se publican: todo cambio va en un PR y lo revisa un founder.
