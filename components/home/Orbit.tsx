import type { CSSProperties } from 'react';

// Diagrama orbital de "Quiénes somos" (v5.1): anillo, anillo punteado que gira al revés con dos lunas,
// centro "kosmos / un equipo" que flota y 5 píldoras que orbitan sin rotar el texto (cada .kpt
// contrarrota). Es una imagen para lectores de pantalla (role="img" + aria-label); el texto interno
// es aria-hidden. Las rotaciones son CSS de tiempo y solo corren con html.motion (home.css).

// Posiciones de las píldoras sobre el anillo (v5.1), en % del cuadrado.
const PTS: [number, number, string][] = [
  [50, 9.5, '#ED7BF5'],
  [88.5, 37.5, '#6BAAF8'],
  [73.8, 82.7, '#EF7652'],
  [26.2, 82.7, '#95E84B'],
  [11.5, 37.5, '#FFFFFF'],
];

export function Orbit({ label, center, items }: { label: string; center: [string, string]; items: string[] }) {
  return (
    <div className="orbit" role="img" aria-label={label}>
      <div aria-hidden="true">
        <div className="o-ring" />
        <div className="kring2">
          <span className="kmoon" style={{ left: -9, top: 'calc(50% - 9px)', background: '#ED7BF5' }} />
          <span className="kmoon" style={{ right: -9, top: 'calc(50% - 9px)', background: '#6BAAF8' }} />
        </div>
        <div className="o-core fl">
          <span>{center[0]}<span>{center[1]}</span></span>
        </div>
        <div className="kring">
          {items.map((it, i) => {
            const [x, y, bg] = PTS[i % PTS.length]!;
            return (
              <div key={it} className="kpt" style={{ left: `${x}%`, top: `${y}%` } as CSSProperties}>
                <span style={{ background: bg }}>{it}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
