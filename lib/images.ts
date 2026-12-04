import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Versión de 640 px de una imagen de public/ (convención del repo: <nombre>-640.webp), si existe.
// Solo en el servidor (build del export estático).
export function small(src: string): string {
  const s = src.replace(/\.(webp|png|jpg)$/, '-640.webp');
  return s !== src && existsSync(join(process.cwd(), 'public', s)) ? s : src;
}

/** srcSet "640w + original" cuando hay versión chica; undefined si no. */
export function smallSrcSet(src: string, w = 1440): string | undefined {
  const s = small(src);
  return s === src ? undefined : `${s} 640w, ${src} ${w}w`;
}
