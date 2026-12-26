// El logo Kosmos en módulos (grilla de 43 × 7, manual de logo v1): lo usan el header, el loader y la escena 04.
const G: Record<string, string[]> = {
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  m: ['00000', '00000', '11110', '10101', '10101', '10101', '10101'],
};
const LETTER_GAP = 2;
/** Píxeles del logo en módulos: [x, y, lado]. El último es el píxel final. */
export const rects: [number, number, number][] = [];
let x = 0;
for (const l of 'kosmos') {
  (G[l] ?? []).forEach((row, r) => row.split('').forEach((v, c) => { if (v === '1') rects.push([x + c, r, 1]); }));
  x += 5 + LETTER_GAP;
}
x -= LETTER_GAP;
rects.push([x + 1, 5, 2]); // el píxel final, apoyado en la línea de base
export const W = x + 3, H = 7;

// Versión en dos líneas (kos / mos.) para la escena 04 en celular, pedida por Coti: mismas letras y mismo píxel final,
// alineadas entre sí a la izquierda, con 3 módulos entre la base de una línea y la altura de x de la otra.
const HALF = 3 * (5 + LETTER_GAP), DOWN = 8;
export const rects2: [number, number, number][] = rects.map(([rx, ry, s]) => (rx < HALF ? [rx, ry, s] : [rx - HALF, ry + DOWN, s]));
export const W2 = W - HALF, H2 = H + DOWN;
