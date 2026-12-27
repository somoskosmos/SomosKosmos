// Imágenes y web en movimiento de cada caso, cuando son distintas de las de content/projects.ts.
// Lo que no está acá sale de projects.ts (image y gallery).

export interface CaseImage {
  src: string;
  /** versión para celular, con su propio encuadre */
  mobile?: string;
  /** lugar propio en la galería, sin importar su orden: a todo el ancho, o a la derecha de la imagen anterior */
  place?: 'wide' | 'side';
  /** proporción con la que se ve entera (ej. '16 / 9'); va junto con `place` */
  ratio?: string;
  /** qué se ve en la imagen; si falta, el texto alternativo es "imagen N" */
  alt?: { es: string; en: string };
}

/** Grabación de la web recorriéndose sola. La imagen fija se ve mientras carga, sin JS y con movimiento reducido. */
export interface CaseRecording {
  video: string;
  poster: string;
}

/** La web del cliente, en su versión de escritorio y de celular. */
export interface CaseWebMedia {
  /** color de fondo, tomado de la marca del cliente */
  color: string;
  desktop: CaseRecording;
  mobile: CaseRecording;
}

export interface CaseMedia {
  cover?: string;
  /** portada para celular (4:3), si la de escritorio se corta mal */
  coverMobile?: string;
  gallery?: CaseImage[];
  /** imagen del caso cuando aparece como "siguiente caso" (4:3) */
  next?: string;
  web?: CaseWebMedia;
  /** la web en inglés, para la versión en inglés del caso; si falta, se usa `web` */
  webEN?: CaseWebMedia;
}

const NUDE = '/projects/nude';
const CALMO = '/projects/calmo';
const MAREBOATS = '/projects/mareboats';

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
  calmo: {
    cover: `${CALMO}/portada.webp`,
    coverMobile: `${CALMO}/portada-mobile.webp`,
    gallery: [
      { src: `${CALMO}/galeria-1.webp`, mobile: `${CALMO}/galeria-1-mobile.webp` },
      { src: `${CALMO}/galeria-2.webp` },
      { src: `${CALMO}/galeria-3.webp` },
      { src: `${CALMO}/galeria-4-flores.webp`, alt: { es: 'flores blancas y rosadas en movimiento', en: 'white and pink flowers in motion' } },
      { src: `${CALMO}/galeria-5.webp` },
      { src: `${CALMO}/galeria-6.webp` },
      {
        src: `${CALMO}/construccion-logo.webp`, place: 'side', ratio: '1640 / 1510',
        alt: { es: 'construcción del logo con sus proporciones', en: 'logo construction with its proportions' },
      },
      { src: `${CALMO}/galeria-7.webp`, mobile: `${CALMO}/siguiente.webp`, place: 'wide', ratio: '16 / 9' },
    ],
    next: `${CALMO}/siguiente.webp`,
    web: {
      color: '#c6b3c2',
      desktop: { video: `${CALMO}/web-desktop.mp4`, poster: `${CALMO}/web-desktop.webp` },
      mobile: { video: `${CALMO}/web-mobile.mp4`, poster: `${CALMO}/web-mobile.webp` },
    },
    webEN: {
      color: '#c6b3c2',
      desktop: { video: `${CALMO}/web-desktop-en.mp4`, poster: `${CALMO}/web-desktop-en.webp` },
      mobile: { video: `${CALMO}/web-mobile-en.mp4`, poster: `${CALMO}/web-mobile-en.webp` },
    },
  },
  mareboats: {
    cover: `${MAREBOATS}/portada.webp`,
    coverMobile: `${MAREBOATS}/portada-mobile.webp`,
    gallery: [
      { src: `${MAREBOATS}/galeria-1.webp`, mobile: `${MAREBOATS}/galeria-1-mobile.webp` },
      { src: `${MAREBOATS}/galeria-2.webp` },
      { src: `${MAREBOATS}/galeria-3.webp` },
      { src: `${MAREBOATS}/galeria-4.webp` },
      { src: `${MAREBOATS}/galeria-5.webp` },
      { src: `${MAREBOATS}/galeria-6.webp` },
      {
        src: `${MAREBOATS}/galeria-7.webp`, place: 'side', ratio: '4 / 5',
        alt: { es: 'posteo con la calificación 5.0 de sus clientes', en: 'social post with its 5.0 guest rating' },
      },
      {
        src: `${MAREBOATS}/galeria-8.webp`, mobile: `${MAREBOATS}/siguiente.webp`, place: 'wide', ratio: '16 / 9',
        alt: { es: 'almohadones con el logo en la lancha', en: 'cushions with the logo on the boat' },
      },
    ],
    next: `${MAREBOATS}/siguiente.webp`,
    // mareboatshvar.com está solo en inglés: la misma grabación va en los dos idiomas
    web: {
      color: '#3cc9db',
      desktop: { video: `${MAREBOATS}/web-desktop.mp4`, poster: `${MAREBOATS}/web-desktop.webp` },
      mobile: { video: `${MAREBOATS}/web-mobile.mp4`, poster: `${MAREBOATS}/web-mobile.webp` },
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
