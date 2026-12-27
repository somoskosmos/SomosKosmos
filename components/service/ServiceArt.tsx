import type React from 'react';
import type { ServiceSlug } from '@/content/services';
import { rects } from '@/components/home/kosmos/logo';

// Ilustración de píxeles de cada servicio (decorativa), sobre una grilla de 48 × 36. Todo son cuadrados: las formas se
// dibujan enteras y una máscara las corta en celdas. El movimiento es solo CSS, a saltos de celda (service.css).

type Tone = 'a' | 'b' | 'c'; // claro, medio, oscuro
const R = ({ x, y, w = 1, h = 1, t = 'a' }: { x: number; y: number; w?: number; h?: number; t?: Tone }) => (
  <rect x={x} y={y} width={w} height={h} className={`sa-${t}`} />
);
/** Marco de un píxel de grosor. */
const Box = ({ x, y, w, h, t = 'a' }: { x: number; y: number; w: number; h: number; t?: Tone }) => (
  <>
    <R x={x} y={y} w={w} t={t} /><R x={x} y={y + h - 1} w={w} t={t} />
    <R x={x} y={y + 1} h={h - 2} t={t} /><R x={x + w - 1} y={y + 1} h={h - 2} t={t} />
  </>
);
/** Dibujo a mano: una letra por celda (a, b, c = tono; . = vacío). */
const Map = ({ x, y, rows }: { x: number; y: number; rows: string[] }) => (
  <>{rows.flatMap((row, r) => [...row].map((v, c) => (v === '.' ? null : <R key={`${r}-${c}`} x={x + c} y={y + r} t={v as Tone} />)))}</>
);
const G = ({ k, children, d = 0 }: { k: string; children: React.ReactNode; d?: number }) => (
  <g className={k} style={{ '--sd': `${d}s` } as React.CSSProperties}>{children}</g>
);
/** Fondo negro para que lo de adelante tape lo de atrás. */
const Solid = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <rect x={x} y={y} width={w} height={h} className="sa-bg" />;

const CURSOR = ['a......', 'aa.....', 'aaa....', 'aaaa...', 'aaaaa..', 'aaaaaa.', 'aaaaaaa', 'aaaa...', 'a..aa..', '...aa..'];
const HILLS = ['.........bb..', '...b....bbbb.', '..bbb..bbbbbb', '.bbbbbbbbbbbb', 'bbbbbbbbbbbbb'];

/** Una web armándose: ventana, título, botón, imagen y tarjetas. */
function Web() {
  return (
    <>
      <Box x={1} y={2} w={44} h={31} />
      <R x={2} y={7} w={42} t="b" />
      <R x={4} y={4} /><R x={6} y={4} /><R x={8} y={4} /><R x={14} y={4} w={18} t="c" />
      <G k="sa-in"><R x={5} y={11} w={15} h={2} /><R x={5} y={14} w={11} h={2} /></G>
      <G k="sa-in" d={0.2}><R x={5} y={18} w={14} t="b" /></G>
      <G k="sa-in" d={0.4}><R x={5} y={20} w={9} h={3} /></G>
      <G k="sa-in" d={0.3}><Box x={24} y={10} w={17} h={13} t="b" /><R x={27} y={12} w={2} h={2} /><Map x={26} y={17} rows={HILLS} /></G>
      {[5, 18, 31].map((x, i) => (
        <G key={x} k="sa-in" d={0.6 + i * 0.15}><R x={x} y={26} w={10} h={3} t="c" /><R x={x} y={30} w={6} t="b" /></G>
      ))}
      {/* contorno negro de una celda, para que el cursor se recorte sobre lo que tiene atrás */}
      <G k="sa-cursor">
        {CURSOR.map((row, r) => <Solid key={r} x={14} y={20 + r} w={row.lastIndexOf('a') + 3} h={3} />)}
        <Map x={15} y={21} rows={CURSOR} />
      </G>
    </>
  );
}

/** Una marca como sistema: la k del logo seleccionada, su paleta y sus tamaños. */
function Brand() {
  const S = 3;
  return (
    <>
      <Box x={2} y={3} w={25} h={29} t="c" />
      {[[1, 2], [26, 2], [1, 31], [26, 31]].map(([x, y]) => <R key={`${x}-${y}`} x={x!} y={y!} w={2} h={2} />)}
      {/* la k del logo, a 3 celdas por módulo, y el píxel final */}
      {rects.filter(([x]) => x < 5).map(([x, y], i) => (
        <G key={`${x}-${y}`} k="sa-in" d={i * 0.08}><R x={7 + x * S} y={7 + y * S} w={S} h={S} /></G>
      ))}
      <G k="sa-blink"><R x={21} y={25} w={3} h={3} /></G>
      {/* paleta */}
      {(['a', 'b', 'c'] as const).map((t, i) => <G key={t} k="sa-in" d={0.5 + i * 0.15}><R x={32 + i * 5} y={3} w={4} h={6} t={t} /></G>)}
      {/* tipografía: tres tamaños */}
      <G k="sa-in" d={0.9}><R x={32} y={13} w={14} h={3} /></G>
      <G k="sa-in" d={1}><R x={32} y={18} w={11} h={2} t="b" /></G>
      <G k="sa-in" d={1.1}><R x={32} y={22} w={14} t="c" /></G>
      {/* el logo en chico */}
      <G k="sa-in" d={1.2}><Box x={32} y={26} w={14} h={7} t="b" /><Map x={37} y={27} rows={['a...', 'a.a.', 'aa..', 'a.a.']} /><R x={42} y={30} /></G>
    </>
  );
}

/** Piezas para redes en sus formatos: historia con video, publicación con foto y una interacción. */
function Content() {
  return (
    <>
      <G k="sa-in"><Box x={2} y={2} w={17} h={31} /><R x={4} y={4} w={6} t="b" /><R x={11} y={4} w={6} t="c" /></G>
      <G k="sa-blink-slow"><Map x={8} y={13} rows={['aa.....', 'aaaa...', 'aaaaaa.', 'aaaaaaa', 'aaaaaa.', 'aaaa...', 'aa.....']} /></G>
      <G k="sa-in" d={0.3}><R x={4} y={26} w={11} h={2} /><R x={4} y={29} w={7} t="b" /></G>
      <G k="sa-in" d={0.4}><Box x={23} y={2} w={22} h={20} t="b" /><R x={26} y={5} w={3} h={3} /><Map x={27} y={15} rows={HILLS} /><R x={24} y={20} w={20} t="b" /></G>
      <G k="sa-in" d={0.7}><Box x={23} y={25} w={12} h={8} t="c" /><R x={25} y={27} w={8} t="b" /><R x={25} y={29} w={5} t="c" /></G>
      <G k="sa-beat"><Map x={38} y={26} rows={['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...']} /></G>
    </>
  );
}

/** Un mensaje que entra y recorre el flujo solo hasta quedar resuelto. */
function Flow() {
  const pulse = (path: string, d: number) => <rect className="sa-a sa-pulse" width={1} height={1} style={{ '--p': `path('${path}')`, '--sd': `${d}s` } as React.CSSProperties} />;
  return (
    <>
      {/* mensaje */}
      <Box x={1} y={10} w={14} h={10} /><Map x={3} y={20} rows={['aaa', 'aa.', 'a..']} />
      <G k="sa-typing"><R x={4} y={14} w={2} h={2} /></G><G k="sa-typing" d={0.2}><R x={7} y={14} w={2} h={2} /></G><G k="sa-typing" d={0.4}><R x={10} y={14} w={2} h={2} /></G>
      {/* cables */}
      <R x={15} y={15} w={6} t="c" /><R x={28} y={15} w={7} t="c" />
      <R x={31} y={5} h={24} t="c" /><R x={32} y={5} w={3} t="c" /><R x={32} y={28} w={3} t="c" />
      {pulse('M15 15 H20', 0)}{pulse('M28 15 H31 V5 H34', 1)}{pulse('M28 15 H34', 1.3)}{pulse('M28 15 H31 V28 H34', 1.6)}
      {/* nodo */}
      <Solid x={21} y={12} w={7} h={7} /><Box x={21} y={12} w={7} h={7} /><G k="sa-blink"><R x={23} y={14} w={3} h={3} /></G>
      {/* calendario, planilla y listo */}
      <Solid x={35} y={1} w={11} h={9} /><Box x={35} y={1} w={11} h={9} t="b" /><R x={36} y={2} w={9} h={2} t="b" /><R x={37} y={5} t="c" /><R x={39} y={5} t="c" /><R x={41} y={5} /><R x={43} y={5} t="c" /><R x={37} y={7} t="c" /><R x={39} y={7} t="c" /><R x={41} y={7} t="c" />
      <Solid x={35} y={11} w={11} h={9} /><Box x={35} y={11} w={11} h={9} t="b" /><R x={37} y={13} w={7} /><R x={37} y={15} w={7} t="c" /><R x={37} y={17} w={4} t="c" />
      <Solid x={35} y={24} w={11} h={9} /><Box x={35} y={24} w={11} h={9} /><Map x={37} y={26} rows={['......a', '.....a.', 'a...a..', '.a.a...', '..a....']} />
    </>
  );
}

const ART: Record<ServiceSlug, () => React.JSX.Element> = { websites: Web, branding: Brand, 'content-motion': Content, 'systems-automation': Flow };

export function ServiceArt({ slug }: { slug: ServiceSlug }) {
  const Art = ART[slug];
  return (
    <svg className="sv-art" viewBox="0 0 48 36" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="sa-cell" width={1} height={1} patternUnits="userSpaceOnUse"><rect width={0.84} height={0.84} fill="#fff" /></pattern>
        <mask id="sa-grid" maskUnits="userSpaceOnUse" x={0} y={0} width={48} height={36}><rect width={48} height={36} fill="url(#sa-cell)" /></mask>
      </defs>
      <g mask="url(#sa-grid)"><Art /></g>
    </svg>
  );
}
