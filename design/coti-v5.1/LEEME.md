# Export v5.1 de Coti (04/12/2026, tarde)

Origen: canvas de Claude Design "Kosmos — Home borrador" (https://claude.ai/artifact/5tsyAjF7YAer4uY8Est79M),
mesa "Home — v5", leída del canvas el 04/12 a las 19:40 (después del export de `design/coti-v5/`, que es de la mañana).

- `Home-v5.1.dc.html` — fuente de la home en su estado actual. Mismo formato dc que `design/coti-v5/Home-v4.dc.html`.
  Las imágenes se referencian como `/_blob/<id>`: son las mismas capturas de casos de `design/coti-v4/assets/`
  (en el código se usan las de mayor resolución que ya están en el repo).
  No hay versión standalone: para comparar lado a lado, renderizá este archivo con el mismo harness que se usó
  para `design/coti-v5/` o reconstruí la vista desde el dc.
- Casos y caso Nude no cambiaron respecto de `design/coti-v5/Casos-standalone.html` y `Caso-Nude-standalone.html`.

Cambios contra `design/coti-v5/Home-v4.dc.html` (detectados al bajarlo; confirmar con el diff):
- Hero: wordmark "somos kosmos." letra por letra con colores y animación (`.kl`), decorativo (`.sr` + `aria-hidden`).
  H1 nuevo: "Estudio de diseño web, branding y SEO. Tu web, tu marca y tu visibilidad, resueltas por un mismo equipo."
- Manifiesto: texto nuevo ("La IA puede hacer una web en minutos, pero no puede conocerte…") y pilares reescritos
  ("que tu marca se vea profesional" reemplaza a "que se vea como vos").
- Quiénes somos: ya no es "Somos Coti y Fede"; ahora "Un solo equipo para todo lo que tu web necesita." con un diagrama
  orbital (Diseño · UX/UI · Desarrollo · SEO · GEO).
- Footer: el wordmark grande `#wm` va oculto; el loop repite hero + marquee.
