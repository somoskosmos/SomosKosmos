const { chromium } = require('playwright');
const [url, out, mode] = process.argv.slice(2);
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: mode !== 'nojs' });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(url, { waitUntil: 'networkidle' }); await p.waitForTimeout(3500);
  await p.screenshot({ path: out + '-1.png' });
  if (mode !== 'nojs') { await p.mouse.move(720, 450); await p.waitForTimeout(900); await p.screenshot({ path: out + '-2hover.png' });
    await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(800); await p.screenshot({ path: out + '-3sheet.png' }); }
  else await p.screenshot({ path: out + '-1full.png', fullPage: true });
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
