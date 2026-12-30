#!/usr/bin/env node
// Guardia SEO: compara el sitio exportado (out/) de un PR contra el de main.
//
//   node scripts/seo-guard.mjs snapshot <carpeta-out> <salida.json>
//   node scripts/seo-guard.mjs compare <base.json> <pr.json> [--seo-files-touched]
//   node scripts/seo-guard.mjs touched <archivo-con-la-lista-de-archivos-cambiados>
//     → imprime los archivos cambiados que tienen dueño en .github/CODEOWNERS (archivos SEO protegidos)
//
// Bloquea (exit 1) si el PR:
//   - introduce un problema nuevo en alguna página (sin title, sin description, sin canonical,
//     más o menos de un H1, imágenes sin alt, JSON-LD roto, noindex);
//   - cambia title, description, canonical, hreflang, texto del H1, JSON-LD, sitemap o robots.txt
//     sin tocar ningún archivo SEO protegido (o sea: un PR "de estética" que movió SEO sin querer);
//   - borra una página que existía.
// Si el PR sí toca archivos SEO (los revisa Fede por CODEOWNERS), los cambios se listan como aviso.
// Sin dependencias: lee el HTML estático con expresiones regulares (el export de Next es predecible).

import fs from 'node:fs';
import path from 'node:path';

const [, , mode, a, b, flag] = process.argv;

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === '_next') continue;
      out.push(...walk(p));
    } else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
const text = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[2] ?? m[3] ?? '') : null;
}

function metaContent(html, key, value) {
  for (const t of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if ((attr(t, key) ?? '').toLowerCase() === value) return attr(t, 'content');
  }
  return null;
}

function analyze(html) {
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim();
  const links = html.match(/<link\b[^>]*>/gi) ?? [];
  const canonical = links.map((l) => (attr(l, 'rel') === 'canonical' ? attr(l, 'href') : null)).find(Boolean) ?? null;
  const hreflang = links
    .filter((l) => attr(l, 'rel') === 'alternate' && attr(l, 'hreflang'))
    .map((l) => `${attr(l, 'hreflang')}=${attr(l, 'href')}`)
    .sort();
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => text(m[1]));
  const imgsNoAlt = (html.match(/<img\b[^>]*>/gi) ?? []).filter((t) => attr(t, 'alt') === null).map((t) => attr(t, 'src'));
  const jsonld = [];
  let jsonldBroken = 0;
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      jsonld.push(JSON.stringify(JSON.parse(m[1])));
    } catch {
      jsonldBroken++;
    }
  }
  const robots = (metaContent(html, 'name', 'robots') ?? '').toLowerCase();
  return {
    title: decode(title),
    description: metaContent(html, 'name', 'description') ?? '',
    canonical,
    hreflang,
    h1: h1s,
    imgsNoAlt,
    jsonld: jsonld.sort(),
    jsonldBroken,
    noindex: robots.includes('noindex'),
  };
}

function snapshot(dir) {
  const pages = {};
  const redirects = {};
  for (const file of walk(dir)) {
    const html = fs.readFileSync(file, 'utf8');
    // Stubs de redirección (URLs viejas) y 404: no son páginas indexables.
    const rel = '/' + path.relative(dir, file).replace(/\\/g, '/').replace(/index\.html$/, '');
    if (/http-equiv="refresh"/i.test(html)) {
      // Solo cuenta la redirección inmediata y dentro del sitio (Google la toma como permanente).
      const to = (metaContent(html, 'http-equiv', 'refresh') ?? '').match(/^\s*0\s*;\s*url=(\/[^#?\s]*)/i)?.[1];
      if (to) redirects[rel] = to;
      continue;
    }
    if (rel === '/404.html' || rel === '/404/') continue;
    pages[rel] = analyze(html);
  }
  const read = (f) => (fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : null);
  const sitemap = read('sitemap.xml');
  return {
    pages,
    redirects,
    sitemap: sitemap ? [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort() : null,
    robots: read('robots.txt'),
  };
}

function problems(p) {
  const out = [];
  if (!p.title) out.push('sin <title>');
  if (!p.description) out.push('sin meta description');
  if (!p.canonical) out.push('sin canonical');
  if (p.h1.length !== 1) out.push(`${p.h1.length} H1 (tiene que haber exactamente 1)`);
  if (p.imgsNoAlt.length) out.push(`imágenes sin alt: ${p.imgsNoAlt.join(', ')}`);
  if (p.jsonldBroken) out.push(`${p.jsonldBroken} bloque(s) JSON-LD que no parsean`);
  if (p.noindex) out.push('noindex');
  return out;
}

const SEO_FIELDS = ['title', 'description', 'canonical', 'hreflang', 'h1', 'jsonld'];

function compare(base, head, seoFilesTouched) {
  const errors = [];
  const changes = [];
  for (const [url, bp] of Object.entries(base.pages)) {
    if (head.pages[url]) continue;
    // Sacar una página se acepta solo si su dirección redirige a otra que existe y el PR toca archivos SEO (lo revisa Fede).
    const to = head.redirects?.[url];
    if (to && head.pages[to] && seoFilesTouched) changes.push(`${url}: se sacó la página y redirige a ${to}`);
    else errors.push(`${url}: la página desapareció${to ? ` (redirige a ${to})` : ''}`);
  }
  for (const [url, hp] of Object.entries(head.pages)) {
    const bp = base.pages[url];
    const before = new Set(bp ? problems(bp) : []);
    for (const pr of problems(hp)) if (!before.has(pr)) errors.push(`${url}: ${pr}`);
    if (!bp) {
      changes.push(`${url}: página nueva`);
      continue;
    }
    for (const f of SEO_FIELDS) {
      if (JSON.stringify(bp[f]) !== JSON.stringify(hp[f])) {
        const show = (v) => (f === 'jsonld' ? '(JSON-LD)' : JSON.stringify(v));
        changes.push(`${url}: cambió ${f}: ${show(bp[f])} → ${show(hp[f])}`);
      }
    }
  }
  if (JSON.stringify(base.sitemap) !== JSON.stringify(head.sitemap)) changes.push('cambió sitemap.xml');
  if (base.robots !== head.robots) changes.push('cambió robots.txt');

  const lines = ['## Guardia SEO', ''];
  if (errors.length) lines.push('### ❌ Problemas nuevos', '', ...errors.map((e) => `- ${e}`), '');
  if (changes.length) {
    lines.push(
      seoFilesTouched ? '### ⚠️ Cambios de SEO (este PR toca archivos SEO: los revisa Fede)' : '### ❌ Cambios de SEO en un PR de estética',
      '',
      ...changes.map((c) => `- ${c}`),
      '',
    );
    if (!seoFilesTouched) {
      lines.push(
        'Este PR no toca archivos SEO, pero el sitio publicado cambió en title, description, H1, schema, canonical, hreflang, sitemap o robots. ' +
          'Probablemente un cambio de diseño movió un H1 o un texto. Pedile a Claude que lo deje igual que antes, o pasáselo a Fede.',
        '',
      );
    }
  }
  if (!errors.length && !changes.length) lines.push('✅ Sin cambios de SEO. Title, description, H1, schema, canonical, hreflang, sitemap y robots quedan iguales.', '');
  const report = lines.join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
  return errors.length > 0 || (changes.length > 0 && !seoFilesTouched) ? 1 : 0;
}

// Archivos protegidos = los que tienen dueño en .github/CODEOWNERS (gana la última regla que coincide).
function codeownersRules() {
  const lines = fs.readFileSync('.github/CODEOWNERS', 'utf8').split('\n');
  const rules = [];
  for (const raw of lines) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const [pattern, ...owners] = line.split(/\s+/);
    let re = pattern
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*\*\//g, '\u0000')
      .replace(/\*\*/g, '.*')
      .replace(/\*/g, '[^/]*')
      .replace(/\u0000/g, '(?:.*/)?');
    re = (pattern.startsWith('/') ? '^' + re.slice(1) : '(?:^|/)' + re) + (pattern.endsWith('/') ? '' : '(?:$|/)');
    rules.push({ re: new RegExp(re), owned: owners.length > 0 });
  }
  return rules;
}

function protectedFiles(files) {
  const rules = codeownersRules();
  return files.filter((f) => {
    let owned = false;
    for (const r of rules) if (r.re.test(f)) owned = r.owned;
    return owned;
  });
}

if (mode === 'touched' && a) {
  const files = fs.readFileSync(a, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean);
  for (const f of protectedFiles(files)) console.log(f);
} else if (mode === 'snapshot' && a && b) {
  const s = snapshot(a);
  fs.writeFileSync(b, JSON.stringify(s, null, 2));
  console.log(`seo-guard: ${Object.keys(s.pages).length} páginas → ${b}`);
} else if (mode === 'compare' && a && b) {
  const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
  process.exit(compare(read(a), read(b), flag === '--seo-files-touched'));
} else {
  console.error('Uso: seo-guard.mjs snapshot <out> <json> | compare <base.json> <pr.json> [--seo-files-touched]');
  process.exit(2);
}
