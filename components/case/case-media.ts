// Imágenes y web en movimiento de cada caso, cuando son distintas de las de content/projects.ts.
// Lo que no está acá sale de projects.ts (image y gallery).

export interface CaseImage {
  src: string;
  /** versión para celular, con su propio encuadre */
  mobile?: string;
}

/** Grabación de la web recorriéndose sola. La imagen fija se ve mientras carga, sin JS y con movimiento reducido. */
export interface CaseRecording {
  video: string;
  poster: string;
}

export interface CaseMedia {
  cover?: string;
  gallery?: CaseImage[];
  /** imagen del caso cuando aparece como "siguiente caso" (4:3) */
  next?: string;
  web?: {
    /** color de fondo, tomado de la marca del cliente */
    color: string;
    desktop: CaseRecording;
    mobile: CaseRecording;
  };
}

const NUDE = '/projects/nude';

export const CASE_MEDIA: Record<string, CaseMedia> = {
  nude: {
    cover: `${NUDE}/portada.webp`,
    gallery: [
      { src: `${NUDE}/galeria-1.webp`, mobile: `${NUDE}/galeria-1-mobile.webp` },
      { src: `${NUDE}/galeria-2.webp` },
      { src: `${NUDE}/galeria-3.webp` },
      { src: `${NUDE}/galeria-4.webp` },
      { src: `${NUDE}/galeria-5.webp` },
      { src: `${NUDE}/galeria-6.webp` },
    ],
    next: `${NUDE}/siguiente.webp`,
    web: {
      color: '#dba38a',
      desktop: { video: `${NUDE}/web-desktop.mp4`, poster: `${NUDE}/web-desktop.webp` },
      mobile: { video: `${NUDE}/web-mobile.mp4`, poster: `${NUDE}/web-mobile.webp` },
    },
  },
};
