// node caseshot.js <url> <outdir> : capturas en posiciones por sección (hero, portada, tarea, qué hicimos, galería, resultado, más casos, CTA)
const { chromium } = require('playwright'); const fs = require('fs');
const [url, out] = process.argv.slice(2);
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000);
  const pos = await p.evaluate(() => { const t = (e) => e ? e.getBoundingClientRect().top + scrollY : null;
    const secs = [...document.querySelectorAll('section')]; const find = (re) => secs.find((s) => re.test(s.textContent.slice(0, 40)));
    return { hero: 0, portada: t(document.querySelector('.cover, .cs-cover')) - 200, tarea: t(find(/la tarea|the brief/)) - 100, hicimos: t(find(/qué hicimos/)) - 100,
      galeria: t(document.querySelector('.gal, .cs-gal')) + 100, resultado: t(find(/el resultado/)) - 100, mas: t(find(/Más casos|More work/)) - 60, cta: document.documentElement.scrollHeight - innerHeight }; });
  let i = 1; for (const [k, y] of Object.entries(pos)) { if (y == null) continue; for (let s = 1; s <= 6; s++) { await p.evaluate((v) => scrollTo(0, v), (y * s) / 6); await p.waitForTimeout(60); } await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${String(i++).padStart(2, '0')}-${k}.png` }); }
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
