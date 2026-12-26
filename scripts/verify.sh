#!/usr/bin/env bash
# Verificación antes de publicar: build estático + chequeos de la home "Del caos a Kosmos".
# Uso: bash scripts/verify.sh
# Sin acceso a Google Fonts (sandbox), exportá NEXT_FONT_GOOGLE_MOCKED_RESPONSES con un mock local.
set -uo pipefail
cd "$(dirname "$0")/.."

fail=0
check() { # check "descripción" comando...
  local name="$1"; shift
  if "$@" >/dev/null 2>&1; then echo "PASS  $name"; else echo "FAIL  $name"; fail=1; fi
}

echo "== build"
if ! npm run build >/tmp/kosmos-build.log 2>&1; then
  echo "FAIL  npm run build (ver /tmp/kosmos-build.log)"; tail -20 /tmp/kosmos-build.log; exit 1
fi
echo "PASS  npm run build"

ES=out/index.html
EN=out/en/index.html
ENG=components/home/kosmos/pixel-engine.ts

echo "== home"
check "home ES existe" test -f "$ES"
check "home EN existe" test -f "$EN"
check "EN con lang=en" grep -q '<html lang="en"' "$EN"
check "H1 ES en el HTML" bash -c "grep -o '<h1[^>]*>.*</h1>' $ES | grep -q 'Estudio de' && grep -o '<h1[^>]*>.*</h1>' $ES | grep -q 'diseño web y SEO'"
check "H1 EN en el HTML" bash -c "grep -o '<h1[^>]*>.*</h1>' $EN | grep -q 'SEO studio'"
check "6 escenas ES" bash -c "[ \$(grep -o 'data-scene=\"[0-5]\"' $ES | sort -u | wc -l) -eq 6 ]"
check "copy escena 02 en el HTML (ES)" grep -q 'Todo empieza con una idea.' "$ES"
check "copy escena 04 en el HTML (EN), en dos líneas" bash -c "grep -q 'From ideas to a system.' $EN && grep -q 'From chaos to Kosmos.' $EN"
check "cierre ES" grep -q 'Tu web tiene que trabajar para tu negocio.' "$ES"
check "CTA a /brief/" grep -q 'href="/brief/"' "$ES"
check "secciones servicios/casos/nosotros/contacto ES" bash -c "grep -q 'id=\"servicios\"' $ES && grep -q 'id=\"casos\"' $ES && grep -q 'id=\"nosotros\"' $ES && grep -q 'id=\"contacto\"' $ES"
check "ancla #planes sigue existiendo" grep -q 'id="planes"' "$ES"
check "grilla oscura marcada para el header" grep -q 'data-dark=""' "$ES"
check "canvas decorativo (aria-hidden)" grep -q 'class="ks-canvas" aria-hidden="true"' "$ES"
check "build-id visible" grep -q 'data-build-id="' "$ES"

echo "== reglas"
check "píxeles solo cuadrados: sin arc/ellipse en el motor" bash -c "! grep -nE '\\.(arc|ellipse|arcTo|roundRect)\\(' $ENG"
check "home sin Syne ni Space Grotesk" bash -c "! grep -rniE 'syne|space.?grotesk' components/home/kosmos content/home-kosmos.ts"
check "copy sin 'código', IA ni Google/IAs" bash -c "! grep -vE '^\\s*//' content/home-kosmos.ts | grep -niE 'en código|hand-coded| IA[ s.,]|\\bAI\\b|ChatGPT|las IAs'"
check "home sin mayúsculas forzadas" bash -c "! grep -q 'text-transform: *uppercase' components/home/kosmos/kosmos.css"
check "sin lorem" bash -c "! grep -rqi 'lorem' components/home/kosmos content/home-kosmos.ts"

echo
if [ $fail -eq 0 ]; then echo "VERIFY: PASS"; else echo "VERIFY: FAIL"; exit 1; fi
