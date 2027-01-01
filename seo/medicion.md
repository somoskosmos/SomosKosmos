# Medición — Somos Kosmos

## Configuración
- [ ] Search Console: propiedad de dominio, sitemap enviado, incluido en "Search generative AI features"
- [ ] Bing Webmaster Tools: importado desde GSC, sitemap enviado
- [ ] robots: Googlebot, Bingbot y OAI-SearchBot permitidos · GPTBot: (decisión del cliente)
- [x] Eventos: `brief_click`, `calendly_click`, `email_click`, `case_visit`, `careers_apply_click`, `instagram_click` (links con `data-event`) y `generate_lead` (envío del brief). Los manda `lib/analytics.ts` a PostHog, sin cookies
- [x] PostHog: proyecto propio de Kosmos (organización "Somos Kosmos", proyecto 429809; no el de MareBoats), con "Enable cookieless tracking" activado. Llave pública en `NEXT_PUBLIC_POSTHOG_KEY` (`.github/workflows/deploy.yml`). Sin la llave no se mide nada
- [x] Origen de cada contacto: sitio, campaña (`utm`) y página de entrada, al final del mensaje del brief en el CRM (`lib/origin.ts`)
- [ ] Google Business Profile: link con UTM, categoría, servicios con el nombre de las páginas

## Baseline de prompts (IA)
| Prompt | Motor | Fecha | ¿Aparece la marca? | Fuentes citadas |
|---|---|---|---|---|

## Baseline de Search Console
Últimos 12 meses al 01/01/2027: 16 clics, 424 impresiones, todos los clics a la home. Diciembre de 2026: 1 clic, 157 impresiones. Sin búsquedas de turismo ni "somos kosmos".

## Revisiones
| Fecha | Semana | Página | Impr. GSC | Pos. media | Clics | Impr. IA | Eventos clave | Acción |
|---|---|---|---|---|---|---|---|---|
