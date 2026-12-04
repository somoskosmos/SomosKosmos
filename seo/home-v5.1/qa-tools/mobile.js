// node mobile.js <url> <out.png> WxH [webkit] : pantalla inicial + chequeo de desborde horizontal
const { chromium, webkit } = require('playwright');
const [url, out, size, bn] = process.argv.slice(2); const [W, H] = size.split('x').map(Number);
(async () => { const b = await (bn === 'webkit' ? webkit : chromium).launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, isMobile: bn !== 'webkit', hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  await p.screenshot({ path: out });
  const r = await p.evaluate(() => { const sw = document.documentElement.scrollWidth; const wide = [...document.querySelectorAll('body *')].filter((e) => { const x = e.getBoundingClientRect(); return x.right > innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.htrack,.mq,.vlayer,.marquee,.pcard,[aria-hidden=true]'); }).slice(0, 5).map((e) => e.tagName + '.' + e.className.toString().slice(0, 30)); const cta = [...document.querySelectorAll('header a')].find((a) => /proyecto|project/i.test(a.textContent)); const cr = cta && cta.getBoundingClientRect(); return { sw, iw: innerWidth, wide, cta: cr ? [Math.round(cr.top), Math.round(cr.bottom), cr.right <= innerWidth] : null }; });
  console.log(size, bn || 'chromium', JSON.stringify(r), 'errors', errs.length); await b.close(); })();
