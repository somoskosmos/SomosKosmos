# Guía para Coti: cambiar la estética de somoskosmos.com con tu Claude

Vos le pedís el cambio a Claude con tus palabras, él lo hace y te devuelve un link para verlo antes de
publicarlo. Si te gusta, apretás un botón y queda publicado. Los textos y el SEO los cuida Fede: si un
cambio los toca, Claude te avisa y lo aprueba él.

---

## Una sola vez (3 clicks)

1. **Entrá a 👉 https://claude.ai/code** con tu cuenta de Claude.
2. Si te pide **"Connect GitHub"**, hacé click y aceptá (es tu usuario `Cotite`).
3. Arriba, donde elige el repositorio, elegí **`somoskosmos/somoskosmos`**.

Listo. Si en el paso 3 no te aparece el repo, avisale a Fede (es un permiso que activa él).

---

## Cada vez que quieras cambiar algo

### 1. Pegá este prompt en Claude Code y completá la última línea

```
MODO DISEÑO. Soy Coti. Leé CLAUDE.md y seguí el modo diseño al pie de la letra.
Cuando termines, dame solo: qué cambiaste, el link del PR y si lo puedo publicar yo o lo tiene que aprobar Fede.

Lo que quiero cambiar: ESCRIBÍ ACÁ QUÉ QUERÉS CAMBIAR
```

Ejemplos de la última línea:
- `Lo que quiero cambiar: los botones de la home más redondeados y con el verde de marca al pasar el mouse.`
- `Lo que quiero cambiar: en mobile, las tarjetas de planes van una abajo de la otra con más aire.`
- `Lo que quiero cambiar: que la sección Quiénes somos se vea como esta captura.` (y adjuntás la captura)
- `Lo que quiero cambiar: aplicá el export nuevo de Claude Design (te lo adjunto).`

Un pedido por vez. Si querés tres cosas distintas, mejor tres prompts.

### 2. Abrí el link que te da Claude

Es la página del cambio en GitHub (un "PR"). En 2 o 3 minutos aparecen ahí:
- Un comentario de **Cloudflare Pages** con un link de **vista previa**: abrilo y mirá el sitio con tu
  cambio, en la compu y en el celu. Todavía no está publicado; es solo para vos.
- Unos tildes: ✅ verdes = todo bien. ❌ rojo = el cambio rompió algo de SEO sin querer (por ejemplo,
  un título). No te preocupes: volvé a Claude y escribile `arreglá lo que marcó la guardia SEO`.

### 3. ¿Querés ajustar algo?

Escribile a Claude en la misma conversación, por ejemplo `un poco más chico el título` o
`volvé el color de antes`. Actualiza el mismo link.

### 4. Publicar

- Si Claude te dijo que **lo podés publicar vos**: con todo en ✅, en el link apretá el botón verde
  **Merge pull request** y después **Confirm merge**. En ~3 minutos está en somoskosmos.com.
- Si te dijo que **lo tiene que aprobar Fede** (porque toca textos o SEO): no hagas nada más, Fede lo
  revisa y lo publica.

---

## Si algo sale mal

- **Publiqué algo y no me gusta:** volvé a Claude y escribile
  `MODO DISEÑO. Soy Coti. Deshacé el último cambio que publiqué (revert) y abrí el PR.`
  Después publicás ese PR igual que siempre.
- **El botón de Merge está gris:** falta un ✅ o falta la aprobación de Fede. Esperá o avisale.
- **Cualquier otra cosa:** mandale el link del PR a Fede.

Tranquila: nada se publica sin pasar por la vista previa y por los controles de SEO, y cualquier
cambio publicado se puede deshacer.
