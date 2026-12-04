// node compose.js <dirA> <dirB> <out> [labelA] [labelB]: une A|B por nombre de archivo, a la mitad de tamaño.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [a, b, out, la = 'diseño', lb = 'build'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1460, height: 480 } });
  for (const f of fs.readdirSync(a).filter((x) => x.endsWith('.png') && fs.existsSync(path.join(b, x)))) {
    const u = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    await pg.setContent(`<body style="margin:0;background:#111;font:600 13px sans-serif;color:#fff;display:flex;gap:20px"><div><div>${la} · ${f}</div><img src="${u(path.join(a, f))}" width="720"></div><div><div>${lb}</div><img src="${u(path.join(b, f))}" width="720"></div></body>`);
    await pg.screenshot({ path: path.join(out, f.replace('.png', '.jpg')), type: 'jpeg', quality: 72, fullPage: true });
  }
  await br.close();
})();
