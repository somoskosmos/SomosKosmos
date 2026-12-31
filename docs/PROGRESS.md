# Progreso

## 2026-12-22 · Home "Del caos a Kosmos" (rama kosmos/home-scrollytelling)
Prompt: `01-prompt-home-scrollytelling.md` (proyecto Kosmos en claude.ai).

Hecho:
- Nueva home ES y EN: header propio (H1 "Estudio de branding y webs" + "Iniciar un proyecto" siempre visibles),
  historia en 5 escenas con píxeles cuadrados en canvas, cierre con CTA, servicios (4), proyectos, nosotros, contacto, pie.
- Sistema de píxeles: `components/home/kosmos/pixel-engine.ts` (estados: origen, caos, conexiones, KOSMOS, sistema/web).
- `scripts/verify.sh`, `CLAUDE.md`, build-id visible en el pie de la home.
- Home anterior (HomeV4) queda en el repo sin uso.

Pendiente:
- Color de acento (Coti).
- Tipografía definitiva (hoy Geist provisoria).
- Revisión de Coti en el celular.

## 2026-12-22 · Rediseño visual de la home (pedido de Coti)
- Lenguaje editorial: fondo claro, títulos condensados en mayúsculas, todo lo demás en mono.
- La historia pasa a una grilla oscura de celdas con caracteres que titilan; los píxeles ocupan celdas y el texto va en
  ventanas negras. KOSMOS con letras de píxel dibujadas a mano (5 × 7).
- Nuevas piezas: hero con título gigante, lista de servicios con resaltado al pasar, franja de texto que corre,
  proyectos en blanco y negro con color al pasar, "nosotros" con relleno palabra por palabra, pie con "¿Empezamos?" gigante.
- Fuentes: Barlow Condensed + DM Mono (se van Geist y Geist Mono).

## 2026-12-23 · Ajustes de Coti
- Píxeles más chicos (celdas de 10 px, 8 px en mobile) y fondo más tenue.
- Google Sans Flex en minúscula para todo el texto (sin mayúsculas forzadas); escala general más chica.
- Ilustraciones con movimiento sutil: el origen respira, pulsos que viajan por la red, brillo que recorre KOSMOS,
  línea de lectura que baja por la web. Ventanas de texto que aparecen y se van suave entre escenas.
- Proyectos en blanco y negro que toman color al pasar el mouse; en el celular, al llegar al centro de la pantalla.

## 2026-12-26 · Loader de entrada (pedido de Coti)
- Un píxel se multiplica, se desordena y arma el logo mientras cargan las fuentes y la ilustración; la pantalla se abre en
  bloques. Dura unos 2,3 s como mínimo; tope 4,5 s. Una vez por visita (y al recargar); no sale al entrar directo a una sección.
- El texto sigue en el HTML. Sin JS no aparece; con movimiento reducido, logo quieto y se va apenas carga.
- Fuentes de `optional` a `swap`: antes, con conexión lenta, quedaba la fuente del sistema toda la visita.
- Escena 04 (pedido de Coti): los píxeles forman el logo (minúscula y píxel final) en vez de KOSMOS en mayúscula. En
  celular va en dos líneas (kos / mos.), más grande y centrado. También se centró la red de la 03 en celular. Se fueron las variantes `?k=` de la palabra.

## 2026-12-27 · Loader al entrar a cada caso (pedido de Coti)
- El logo de la home, más corto, mientras se cargan la portada y la galería completa (`components/case/CaseLoader.tsx`). Mínimo
  ~1,2 s; a los 4 s se abre igual. Una vez por caso y por visita (y al recargar), también navegando desde la home.
- Las imágenes ya no esperan al scroll para pedirse, y cada una se descubre recién cuando está lista.
- Galerías de The Red Guild, Security Alliance y Órbita en WebP: mismas imágenes, mucho más livianas.

## 2026-12-27 · Páginas de servicio con el estilo de la home (pedido de Coti)
- Diseño web, Branding, Contenido para redes y Automatizaciones, en español e inglés, en las mismas direcciones de antes.
- Cada una: descripción, qué incluye, cómo trabajamos, preguntas y un contacto igual para todas. Ilustración de píxeles propia.
- Sin dron y sin "en código" (decisiones de Coti). Diseño web muestra los planes sin montos (pedido de Coti: no condicionar
  cada propuesta), y diseño web, branding y contenido listan proyectos con enlace a cada caso (decisión de Fede). Los H1 no cambiaron. `#pricing` lleva al bloque "SEO y plan mensual".
- Proyectos en los servicios: solo MareBoats, Nude, Calmo y The Red Guild por ahora (pedido de Coti). Cada plan lleva al contacto de la página.
- Los componentes de `components/sections/` quedan en el repo sin uso.

## 2026-12-27 · Márgenes, retícula e ilustraciones (pedido de Coti)
- Toda la web en 12 columnas, con márgenes cuatro veces más grandes en compu (de 28 a 112 px o más). Tablet 64, celular hasta 32.
- Ilustraciones de los servicios redibujadas con el mismo píxel de la primera pantalla de la home, de arriba a abajo y al corte.

## 2026-12-27 · Las páginas que seguían con el estilo anterior (pedido de Coti)
- Formulario, todos los proyectos, privacidad y 404 pasan al lenguaje de la home, en español e inglés. Mismos textos, H1 y direcciones.
- Todos los proyectos: arriba los que tienen imágenes nuevas (la selección de la home), abajo el resto en una lista. Se va la esfera.
- La home ya no enlaza a "Todos los proyectos" (pedido de Coti): alcanza con la sección Proyectos, la del menú.
- Revisados todos los enlaces internos: ninguna página enlazada queda con el estilo anterior.

## 2026-12-27 · Se saca "Todos los proyectos" (pedido de Coti)
- `/project/` y `/en/project/` dejan de ser páginas y llevan a la sección Proyectos de la home. Cada caso conserva su dirección.
- Salen del sitemap y de las migas de los casos.
- En el sitio se ven y se enlazan solo MareBoats, Nude, Calmo y The Red Guild (decisión de Coti, 29/12). Las páginas de los otros siete casos siguen publicadas, sin enlaces.
- La guardia SEO acepta sacar una página si su dirección redirige a otra que existe y el PR toca archivos SEO.

## 2026-12-27 · Desplegable de servicios en el menú (pedido de Coti)
- "Servicios" sigue llevando a la sección; al pasar el mouse (o con el teclado) se abren los cuatro servicios, cada uno a su página.
- En celular, los cuatro van listados debajo de "Servicios" en el menú.

## 2026-12-30 · Revisión final
- Privacidad en inglés (`/en/privacidad/`; la guardia no admite páginas nuevas sin indexar, así que esta se indexa y no va en el sitemap). Se corrige que el formulario ya no está en la home.
- La página de error suma una línea y un botón en inglés.

## 2026-12-30 · Careers (pedido de Coti)
- Página nueva `/careers/` y `/en/careers/`, enlazada desde el pie de todas las páginas. Portada general, un rol abierto (Business Developer, remoto) y postulación abierta para quien no encuentra el suyo.
- No habla de sueldo (decisión de Coti). Las postulaciones llegan por email a hello@somoskosmos.com con el asunto ya escrito.
- Ilustración propia: un equipo con un lugar vacío que se completa. Textos en `content/careers.ts`.
