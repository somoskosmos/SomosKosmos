// node shoot.js <url> <outdir> <design|build> [chromium|webkit] [WxH]
// Capturas en las mismas posiciones de scroll, calculadas desde el DOM (sirve para el diseño y el build).
const { chromium, webkit } = require('playwright');
const fs = require('fs');
const [url, out, mode, bname = 'chromium', size = '1440x900'] = process.argv.slice(2);
const [W, H] = size.split('x').map(Number);
const SEL = mode === 'design'
  ? { mani: '#servicios', plans: '#planes', hs: 'section.hs', cases: '#casos', about: '#nosotros', process: '#nosotros + section', faq: 'section:has(details)', contact: '#contacto', pie: '#pie', loop: '#loop' }
  : { mani: '#manifiesto, #manifesto', plans: '#planes, #plans', hs: 'section.hs', cases: '#casos, #work', about: '#nosotros, #about', process: '#proceso, #process', faq: '#preguntas, #faq', contact: '#contacto, #contact', pie: '#pie', loop: '#loop' };

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await (bname === 'webkit' ? webkit : chromium).launch();
  const page = await b.newPage({ viewport: { width: W, height: H } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);
  const top = (s) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : null; }, s);
  const hgt = (s) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().height : null; }, s);
  const go = async (name, y, wait = 1200) => {
    if (y == null) { console.log('skip', name); return; }
    // en pasos, para que las animaciones atadas al scroll sigan el recorrido
    const cur = await page.evaluate(() => scrollY);
    const steps = Math.min(12, Math.max(1, Math.round(Math.abs(y - cur) / 400)));
    for (let i = 1; i <= steps; i++) { await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), cur + ((y - cur) * i) / steps); await page.waitForTimeout(60); }
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${out}/${name}.png` });
    console.log(name, Math.round(y));
  };
  await go('01-hero', 0, 400);
  const mT = await top(SEL.mani), mH = await hgt(SEL.mani);
  await go('02-emojis', mT - H * 0.55);
  const mt = await page.evaluate(() => { const e = document.getElementById('mtext') || document.querySelector('.mtext, [data-manifesto]'); return e ? { t: e.getBoundingClientRect().top + scrollY, h: e.getBoundingClientRect().height } : null; });
  await go('03-mani-mitad', mt ? mt.t + mt.h / 2 - H * 0.62 : mT + mH * 0.25);
  const pil = await page.evaluate((s) => { const sec = document.querySelector(s); const g = [...sec.querySelectorAll('div,ul')].find((d) => getComputedStyle(d).display === 'grid'); return g ? g.getBoundingClientRect().top + scrollY : null; }, SEL.mani);
  await go('04-pilares', pil != null ? pil - H * 0.4 : mT + mH - H);
  const pl = await page.evaluate((s) => { const p = document.querySelector(s); const r = p.getBoundingClientRect(); const a = p.querySelector('.pgT').getBoundingClientRect().height; const z = p.querySelector('.pgB').getBoundingClientRect().height; const st = p.querySelector('.pstk').getBoundingClientRect().height; return { top: r.top + scrollY, a, max: r.height - z - st }; }, SEL.plans);
  for (let k = 0; k < 4; k++) await go(`05-plan-${k + 1}`, pl.top + pl.a + (k * (pl.max - pl.a)) / 3 + (k ? 0 : 1), 1400);
  const hT = await top(SEL.hs), hH = await hgt(SEL.hs);
  for (const [n, f] of [['06-extras-inicio', 0], ['07-extras-mitad', 0.5], ['08-extras-final', 1]]) await go(n, hT + f * (hH - H));
  await go('09-casos', await top(SEL.cases));
  await go('10-quienes', (await top(SEL.about)) - 60, 2000);
  await go('11-proceso', (await top(SEL.process)) - 120, 1600);
  await go('12-faq', (await top(SEL.faq)) - 40);
  await go('13-contacto', await top(SEL.contact));
  await go('14-footer', (await top(SEL.pie)) - H * 0.4);
  // empalme del loop: el borde superior del loop a un 30 % de la pantalla
  const lT = await top(SEL.loop);
  await go('15-loop', lT - H * 0.75, 1500);
  console.log('errors', JSON.stringify(errors));
  await b.close();
})();
