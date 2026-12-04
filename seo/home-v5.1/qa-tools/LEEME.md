# Herramientas de QA de la v5.1 (fuera del build)

Para repetir la comparación diseño vs build. Requieren `playwright` (y `serve`) instalados aparte, en una
carpeta temporal: `npm i playwright serve`.

1. Desempaquetar el bundle standalone de Coti (runtime + fuentes + React):
   `python3 unbundle.py design/coti-v5/Home-v5-standalone.html <tmp>/design/v5` (igual para `Casos`, `Caso-Nude`, `Caso-MareBoats`).
2. Armar el render de un `.dc.html` sin standalone con ese runtime: `python3 mk51.py <tmp> <repo>` → `<tmp>/design/v51/`.
   (`/_blob/<id>` → `design/coti-v4/assets/<id>.jpg`, Google Fonts → las woff2 embebidas). En los standalone de casos,
   reemplazar las URLs de jsdelivr del runtime por los archivos locales de React (ver CAMBIOS.md).
3. Servir: `node dserve.js <tmp>/design design/coti-v4/assets 4401` y `npx serve -l 4400 out`.
4. Capturas: `node shoot.js http://localhost:4401/v51/ <dir> design` · `node shoot.js http://localhost:4400/ <dir> build [webkit]`
   · `node compose.js <dirA> <dirB> <salida>` (lado a lado). Casos: `caseshot.js`, `wallshot.js`. Loop: `loop.js`. Mobile: `mobile.js`.
5. Diff del diseño: `python3 norm.py <a>.dc.html` y `python3 text.py <a>.dc.html`, después `diff`.
