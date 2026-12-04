'use client';

import { useEffect, useRef, useState } from 'react';
import { motionOn } from '@/lib/motion/ticker';

// Muro de casos de Coti (design/coti-v5/Casos-standalone.html): esfera WebGL de tarjetas que se arrastra,
// se mueve con la rueda y gira sola despacio; al pasar por una tarjeta se resalta y al tocarla abre una
// ficha con el link al caso. Portado del script de la mesa casi sin cambios (CFG, shaders, interacción).
// Mejora progresiva: el HTML trae la lista de casos (CasesWallPage). Este componente solo monta la esfera
// si hay JS, movimiento permitido (html.motion) y WebGL; si no, queda la lista (ver case.css .wall-on).

export interface WallItem {
  n: string; k: string; success: boolean; img?: string; e?: string; c: string; href: string; tags: string[];
}
export interface WallCopy { did: string; open: string; close: string; success: string }

const CFG = { perRing: 30, fill: .872, vStretch: 1.2, cam: 1.75, zoom: 1.67, zoomMobile: 3, rows: 10, rowGap: 1.1, tilt: -15, speeds: [1, -.9, 1.1, -1, .9, -1.1, 1, -.9, 1.1, -1], auto: .0017 };
const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789#%&@+*/';

export function CasesWall({ items, copy }: { items: WallItem[]; copy: WallCopy }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const capN = useRef<HTMLSpanElement>(null);
  const capK = useRef<HTMLElement>(null);
  const [sheet, setSheet] = useState<WallItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (sheet) closeRef.current?.focus(); }, [sheet]);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSheet(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !motionOn()) return;
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (!gl) return; // sin WebGL queda la lista
    root.appendChild(canvas);
    document.documentElement.classList.add('wall-on');
    const BASE = items, nb = BASE.length;
    const BG = [33 / 255, 33 / 255, 33 / 255] as const;
    const NR = nb * Math.max(1, Math.ceil(CFG.perRing / nb)), ROWS = CFG.rows, MID = (ROWS - 1) / 2;
    const STEP = 2 * Math.PI / NR, CW = STEP * CFG.fill, CH = CW * .75 * CFG.vStretch, RGAP = CH * CFG.rowGap;
    const mix = (a: number[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]!; b[i] = b[j]!; b[j] = t; } return b; };
    const order = mix(BASE.map((_, i) => i)), half = Math.ceil(nb / 2), groups = [order.slice(0, half), order.slice(half)];
    const rings: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      const g = groups[r % 2]!; let seq: number[] = []; let guard = 0;
      while (seq.length < NR && guard < 400) { guard++; const chunk = mix(g); const tail = seq.slice(-2); if (chunk.slice(0, 2).some((v) => tail.includes(v))) continue; seq = seq.concat(chunk); }
      rings.push(seq.slice(0, NR));
    }
    const mk = (t: number, src: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || 'shader'); return o; };
    const VS = 'attribute vec2 aPos;attribute vec2 aUv;uniform float uLon;uniform float uLat;uniform float uScale;uniform float uCam;uniform vec2 uF;uniform vec2 uRoll;uniform vec2 uPan;varying vec2 vUv;varying float vFace;void main(){float lo=uLon+aPos.x*uScale;float la=uLat+aPos.y*uScale;vec3 p=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));vFace=dot(p,normalize(vec3(0.0,0.0,uCam)-p));vUv=aUv;float w=uCam-p.z;gl_Position=vec4(uF.x*(uRoll.x*p.x-uRoll.y*p.y)+uPan.x,uF.y*(uRoll.y*p.x+uRoll.x*p.y)+uPan.y,0.0,w);}';
    const FS = 'precision mediump float;uniform sampler2D uTex;uniform float uHov;uniform float uGl;uniform float uDim;uniform float uTime;uniform vec3 uBg;varying vec2 vUv;varying float vFace;float rnd(float n){return fract(sin(n)*43758.5453);}void main(){vec2 q=(vUv-0.5)*vec2(4.0,3.0);vec2 e=abs(q)-vec2(2.0,1.5)+0.12;float sd=length(max(e,0.0))-0.12;float a=(1.0-smoothstep(-0.012,0.012,sd))*smoothstep(0.0,0.22,vFace);if(0.01>a)discard;vec2 uv=vUv;if(uGl>0.0){float band=floor(uv.y*22.0);float r=rnd(band*7.13+floor(uTime*20.0)*3.7);uv.x=clamp(uv.x+step(0.78,r)*(r-0.78)*0.45*uGl,0.0,1.0);if(uGl>0.55){vec2 px=vec2(36.0,27.0);uv=(floor(uv*px)+0.5)/px;}}float ca=0.012*uGl;vec3 col=vec3(texture2D(uTex,uv+vec2(ca,0.0)).r,texture2D(uTex,uv).g,texture2D(uTex,uv-vec2(ca,0.0)).b);col*=1.0+0.1*uHov;col=mix(col,uBg,uDim*0.62);gl_FragColor=vec4(mix(uBg,col,a),1.0);}';
    let raf = 0;
    const cleanup: (() => void)[] = [];
    try {
      const pr = gl.createProgram()!; gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      const U = (n: string) => gl.getUniformLocation(pr, n);
      const L = { pos: gl.getAttribLocation(pr, 'aPos'), uv: gl.getAttribLocation(pr, 'aUv'), lon: U('uLon'), lat: U('uLat'), sc: U('uScale'), cam: U('uCam'), f: U('uF'), roll: U('uRoll'), pan: U('uPan'), tex: U('uTex'), hov: U('uHov'), gl: U('uGl'), dim: U('uDim'), time: U('uTime'), bg: U('uBg') };
      const GX = 20, GY = 10, vt: number[] = [], ix: number[] = [];
      for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { const u = x / GX, v = y / GY; vt.push((u - .5) * CW, (.5 - v) * CH, u, v); }
      for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x, b = a + 1, c = a + GX + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vt), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(L.pos); gl.vertexAttribPointer(L.pos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(L.uv); gl.vertexAttribPointer(L.uv, 2, gl.FLOAT, false, 16, 8);
      const texs: WebGLTexture[] = [];
      const upload = (i: number, cv: HTMLCanvasElement) => {
        const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        texs[i] = t;
      };
      // Fuentes del sitio (next/font les cambia el nombre): se leen de la página.
      const display = getComputedStyle(document.querySelector('.wall h1') || document.body).fontFamily;
      const body = getComputedStyle(document.body).fontFamily;
      const card = (it: WallItem, img: HTMLImageElement | null) => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const x = cv.getContext('2d')!; x.fillStyle = it.c; x.fillRect(0, 0, 1024, 1024);
        if (img) { const ar = 4 / 3, sw = img.naturalWidth, sh = img.naturalHeight; let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; } x.drawImage(img, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, 1024, 1024); }
        else { x.save(); x.scale(1, 4 / 3); x.fillStyle = '#212121'; x.font = `700 104px ${display}`; x.textBaseline = 'alphabetic'; x.fillText(it.n, 56, 700); if (it.e) { x.font = '150px sans-serif'; x.textAlign = 'right'; x.fillText(it.e, 980, 190); x.textAlign = 'left'; } x.restore(); }
        if (it.success) { x.save(); x.scale(1, 4 / 3); x.font = `700 34px ${body}`; const tw = x.measureText(copy.success).width; x.fillStyle = '#95E84B'; x.beginPath(); if (x.roundRect) x.roundRect(48, 40, tw + 44, 60, 30); else x.rect(48, 40, tw + 44, 60); x.fill(); x.fillStyle = '#212121'; x.fillText(copy.success, 70, 81); x.restore(); }
        return cv;
      };
      let loaded = 0, started = false;
      let W = 0, H = 0, F = [1, 1];
      const pan = [0, 0], tpan = [0, 0];
      let latOff = 0, latVel = 0, drift = 0, dv = 0, rot = -70, vel = .2, drag = false, lx = 0, ly = 0, moved = 0, last = 0, hov = -1, anyH = 0, active = -1;
      let quads: [number, number][][] = [];
      const meta: { cs: number; bi: number }[] = [];
      const TR = CFG.tilt * Math.PI / 180, CT = Math.cos(TR), ST = Math.sin(TR);
      const hv = new Float32Array(ROWS * NR), gt = new Float64Array(ROWS * NR).fill(-1e9);
      const size = () => { const r = root.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height); const z = W < 641 ? CFG.zoomMobile : CFG.zoom; F = [z, z * W / H]; };
      window.addEventListener('resize', size); cleanup.push(() => window.removeEventListener('resize', size));
      const proj = (lo: number, la: number): [number, number] => { const px = Math.cos(la) * Math.sin(lo), py = Math.sin(la), pz = Math.cos(la) * Math.cos(lo), w = CFG.cam - pz; const cx = (F[0]! * (CT * px - ST * py) + pan[0]!) / w, cy = (F[1]! * (ST * px + CT * py) + pan[1]!) / w; return [(cx * .5 + .5) * W, (.5 - cy * .5) * H]; };
      let capT = 0;
      const setCap = (it: WallItem) => {
        window.clearTimeout(capT); if (capK.current) capK.current.textContent = it.k; let n = 0; const T = 9, txt = it.n;
        const stp = () => { n++; const keep = Math.floor(txt.length * n / T); let out = ''; for (let i = 0; i < txt.length; i++) { const ch = txt.charAt(i); out += (i < keep || ch === ' ') ? ch : CHARS.charAt(Math.floor(Math.random() * CHARS.length)); } if (capN.current) capN.current.textContent = out; if (n < T) capT = window.setTimeout(stp, 38); else if (capN.current) capN.current.textContent = txt; };
        stp();
      };
      const tick = (t: number) => {
        try {
          const dt = Math.min(40, t - last || 16); last = t;
          if (!drag) { const tg = hov >= 0 ? 0 : CFG.auto; dv += (tg - dv) * Math.min(1, dt * .0022); drift += dv * dt; const fr = Math.exp(-dt * .0032); vel *= fr; latVel *= fr; rot += vel * dt; latOff += latVel * dt; }
          pan[0]! += (tpan[0]! - pan[0]!) * Math.min(1, dt * .004); pan[1]! += (tpan[1]! - pan[1]!) * Math.min(1, dt * .004);
          gl.clearColor(BG[0], BG[1], BG[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(L.cam, CFG.cam); gl.uniform2f(L.f, F[0]!, F[1]!); gl.uniform2f(L.roll, CT, ST); gl.uniform2f(L.pan, pan[0]! * .05, -pan[1]! * .05); gl.uniform1i(L.tex, 0); gl.uniform1f(L.time, t / 1000); gl.uniform3f(L.bg, BG[0], BG[1], BG[2]);
          anyH += ((hov >= 0 ? 1 : 0) - anyH) * Math.min(1, dt * .008);
          let best = -2, bi = 0; quads = [];
          const SPAN = ROWS * RGAP;
          for (let rw = 0; rw < ROWS; rw++) {
            const lat = (((rw - MID) * RGAP + latOff + SPAN * 1.5) % SPAN + SPAN) % SPAN - SPAN / 2, off = (rw % 2) * STEP * .5, sp = CFG.speeds[rw % CFG.speeds.length]!, ring = rings[rw]!;
            for (let i = 0; i < NR; i++) {
              const id = rw * NR + i; let lon = i * STEP + off + (rot + drift * sp) * Math.PI / 180; lon = ((lon % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
              const cs = Math.cos(lon); if (rw === Math.round(MID) && cs > best) { best = cs; bi = id; }
              hv[id]! += ((id === hov ? 1 : 0) - hv[id]!) * Math.min(1, dt * .012);
              if (cs < -.2) continue;
              const g = Math.max(0, 1 - (t - gt[id]!) / 420);
              gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texs[ring[i]!]!);
              gl.uniform1f(L.lon, lon); gl.uniform1f(L.lat, lat); gl.uniform1f(L.sc, 1 + .1 * hv[id]!); gl.uniform1f(L.hov, hv[id]!); gl.uniform1f(L.gl, id === hov ? g : 0); gl.uniform1f(L.dim, anyH * (1 - hv[id]!));
              gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
              quads[id] = [proj(lon - CW / 2, lat + CH / 2), proj(lon + CW / 2, lat + CH / 2), proj(lon + CW / 2, lat - CH / 2), proj(lon - CW / 2, lat - CH / 2)];
              meta[id] = { cs, bi: ring[i]! };
            }
          }
          const cur = hov >= 0 ? hov : bi;
          if (cur !== active) { active = cur; const m = meta[cur]; const bx = m ? m.bi : rings[Math.round(MID)]![cur % NR]!; setCap(BASE[bx]!); }
        } catch (err) { console.warn('kosmos casos', err); }
        raf = requestAnimationFrame(tick);
      };
      const go = () => { if (started || loaded < nb) return; started = true; size(); requestAnimationFrame(() => canvas.classList.add('in')); raf = requestAnimationFrame(tick); };
      const ready = document.fonts?.ready ?? Promise.resolve();
      ready.then(() => {
        BASE.forEach((it, i) => {
          if (it.img) { const im = new Image(); im.onload = () => { upload(i, card(it, im)); loaded++; go(); }; im.onerror = () => { upload(i, card(it, null)); loaded++; go(); }; im.src = it.img; }
          else { upload(i, card(it, null)); loaded++; go(); }
        });
      });
      const hit = (px: number, py: number) => {
        let found = -1, bc = -2;
        for (let i = 0; i < quads.length; i++) {
          const q = quads[i]; const m = meta[i]; if (!q || !m || m.cs < .2) continue; let ins = true, sg = 0;
          for (let k = 0; k < 4; k++) { const a = q[k]!, b = q[(k + 1) % 4]!, cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]); if (cr !== 0) { const s2 = cr > 0 ? 1 : -1; if (sg === 0) sg = s2; else if (s2 !== sg) { ins = false; break; } } }
          if (ins && m.cs > bc) { bc = m.cs; found = i; }
        }
        return found;
      };
      const pt = (e: PointerEvent): [number, number] => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const setHov = (i: number) => { if (i !== hov) { hov = i; if (i >= 0) gt[i] = performance.now(); } canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; };
      const down = (e: PointerEvent) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; vel = 0; latVel = 0; canvas.classList.add('drag'); try { canvas.setPointerCapture(e.pointerId); } catch { /* sin captura */ } };
      const move = (e: PointerEvent) => {
        const p = pt(e); tpan[0] = (p[0] / W - .5) * 2; tpan[1] = (p[1] / H - .5) * 2;
        if (drag) { const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); const d = (dx * CT - dy * ST) * .1, dl = (-dy * CT - dx * ST) * .0018; rot += d; vel = d / 16; latOff += dl; latVel = dl / 16; setHov(-1); }
        else if (e.pointerType === 'mouse') setHov(hit(p[0], p[1]));
      };
      const up = (e: PointerEvent) => { if (!drag) return; drag = false; canvas.classList.remove('drag'); if (moved < 6) { const p = pt(e), i = hit(p[0], p[1]); if (i >= 0 && meta[i]) setSheet(BASE[meta[i]!.bi]!); } };
      const cancel = () => { drag = false; canvas.classList.remove('drag'); };
      const wheel = (e: WheelEvent) => { e.preventDefault(); const k = e.deltaMode === 1 ? 16 : 1, dx = e.deltaX * k, dy = e.deltaY * k; const d = (-dx * CT + dy * ST) * .06, dl = (dy * CT + dx * ST) * .0011; rot += d; vel = d / 16; latOff += dl; latVel = dl / 16; };
      const leave = () => { setHov(-1); tpan[0] = 0; tpan[1] = 0; };
      canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', cancel); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('mouseleave', leave);
      cleanup.push(() => { window.clearTimeout(capT); });
    } catch (err) {
      console.warn('kosmos casos', err);
      canvas.remove(); document.documentElement.classList.remove('wall-on');
      return;
    }
    return () => { cancelAnimationFrame(raf); cleanup.forEach((f) => f()); canvas.remove(); document.documentElement.classList.remove('wall-on'); };
  }, [items, copy]);

  return (
    <>
      <div ref={rootRef} className="wall-world" aria-hidden="true" />
      <div className="wall-vig" aria-hidden="true" />
      <p className="wall-cap" aria-hidden="true"><span ref={capN} /> <i ref={capK} /></p>
      {sheet ? (
        <div className="wall-sheet" role="dialog" aria-modal="true" aria-labelledby="wall-sname" onClick={(e) => { if (e.target === e.currentTarget) setSheet(null); }}>
          <button ref={closeRef} className="wall-x" type="button" aria-label={copy.close} onClick={() => setSheet(null)}>✕</button>
          <div className="wall-card">
            <div className="wall-med" style={{ backgroundColor: sheet.c, backgroundImage: sheet.img ? `url(${sheet.img})` : 'none' }} />
            <div className="wall-inf">
              <span className="chip">{sheet.k}</span>
              <h2 id="wall-sname">{sheet.n}</h2>
              <p>{copy.did} {sheet.tags.join(' · ')}</p>
              <a className="wall-go" href={sheet.href}>{copy.open}</a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
