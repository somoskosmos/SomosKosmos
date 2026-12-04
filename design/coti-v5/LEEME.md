# Export v5 de Coti (04/12/2026)

Origen: canvas de Claude Design "Kosmos — Home borrador" (https://claude.ai/artifact/5tsyAjF7YAer4uY8Est79M),
descargado como HTML autocontenido el 04/12 y desarmado.

- `Home-v4.dc.html` — fuente de la mesa "Home — v4 con movimiento" en su estado del 04/12 (= v5).
  Mismo formato dc que design/coti-v4/Home-v4.dc.html, salvo que los assets se referencian por UUID
  (los assets de la home son las mismas capturas de casos que ya están en coti-v4/assets/).
- `Home-v5-standalone.html` — la misma mesa empaquetada con fuentes, scripts e imágenes.
  Se abre directo en el navegador (doble clic o python3 -m http.server). Usar para las capturas lado a lado.
- `Casos-standalone.html`, `Caso-Nude-standalone.html`, `Caso-MareBoats-standalone.html` — fuera de alcance
  de este PR (plantilla de casos, intake aparte). Solo referencia.

Cambios vistos a simple vista contra producción: sección nueva "Quiénes somos" (Somos Coti y Fede),
manifiesto con 4 pilares (suma "que se vea como vos"), FAQ nueva "¿La web puede estar en varios idiomas?".
