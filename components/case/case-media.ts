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
  // mismas imágenes de projects.ts, en un formato mucho más liviano
  'security-alliance': {
    gallery: [
      { src: '/projects/security-alliance/gallery-1.webp' },
      { src: '/projects/security-alliance/gallery-2.webp' },
      { src: '/projects/security-alliance/gallery-3.webp' },
      { src: '/projects/security-alliance/gallery-4.webp' },
    ],
  },
  'the-red-guild': {
    gallery: [
      { src: '/projects/the-red-guild/gallery-1.webp' },
      { src: '/projects/the-red-guild/gallery-2.webp' },
      { src: '/projects/the-red-guild/gallery-3.webp' },
      { src: '/projects/the-red-guild/gallery-4.webp' },
      { src: '/projects/the-red-guild/gallery-5.webp' },
      { src: '/projects/the-red-guild/gallery-6.webp' },
    ],
  },
  orbita: {
    gallery: [
      { src: '/projects/orbita/orbita-01.webp' },
      { src: '/projects/orbita/orbita-02.webp' },
      { src: '/projects/orbita/orbita-03.webp' },
      { src: '/projects/orbita/orbita-04.webp' },
      { src: '/projects/orbita/orbita-05.webp' },
      { src: '/projects/orbita/orbita-06.webp' },
    ],
  },
};
