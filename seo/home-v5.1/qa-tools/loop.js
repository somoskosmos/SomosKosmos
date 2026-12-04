// node loop.js <url> <chromium|webkit> WxH : las tres situaciones del loop + reduced-motion + errores
const { chromium, webkit } = require('playwright');
const [url, bn, size] = process.argv.slice(2); const [W, H] = size.split('x').map(Number);
(async () => {
  const B = bn === 'webkit' ? webkit : chromium; const b = await B.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  const st = () => p.evaluate(() => ({ y: Math.round(scrollY), lap: sessionStorage.getItem('kosmos:lap') }));
  await p.mouse.move(W / 2, H / 2);
  for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, -400); await p.waitForTimeout(120); }
  await p.waitForTimeout(500); const s1 = await st();
  // ir cerca del final y bajar con la rueda hasta empalmar
  const end = await p.evaluate(() => document.getElementById('loop').getBoundingClientRect().top + scrollY);
  await p.evaluate((y) => scrollTo(0, y - innerHeight * 1.2), end); await p.waitForTimeout(600);
  let s2; for (let i = 0; i < 40; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(90); s2 = await st(); if (s2.lap) break; }
  await p.waitForTimeout(1200); s2 = await st();
  // volver arriba y subir: después de una vuelta lleva al final
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(1200);
  for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -300); await p.waitForTimeout(150); }
  await p.waitForTimeout(600); const s3 = await st();
  console.log(bn, size, 'primera visita arriba+subir:', JSON.stringify(s1), '| empalme:', JSON.stringify(s2), '| tras vuelta arriba+subir:', JSON.stringify(s3), '| final≈', Math.round(end), '| errores', errs.length, errs.slice(0, 2).join(' / '));
  // reduced-motion
  const c2 = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' }); const q = await c2.newPage();
  await q.goto(url, { waitUntil: 'networkidle' }); await q.waitForTimeout(1000);
  const rm = await q.evaluate(() => ({ motion: document.documentElement.classList.contains('motion'), anims: document.getAnimations().filter((a) => a.playState === 'running').length, loopVisible: getComputedStyle(document.querySelector('.loop-tail')).display }));
  console.log('   reduced-motion:', JSON.stringify(rm));
  await b.close();
})();
