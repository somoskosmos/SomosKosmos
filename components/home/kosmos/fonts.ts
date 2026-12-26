import localFont from 'next/font/local';

// Google Sans Flex (variable, todo el texto) + DM Mono (solo los caracteres decorativos de la grilla oscura).
// Licencia SIL OFL 1.1: fonts/OFL.txt. display 'swap': si la fuente tarda igual se aplica al llegar
// (con 'optional' quedaba la del sistema toda la visita); en la home el cambio pasa detrás del loader.
export const kosmosSans = localFont({
  src: './fonts/google-sans-flex-latin-wght-normal.woff2',
  weight: '100 1000',
  variable: '--ks-sans',
  display: 'swap',
});

export const kosmosMono = localFont({
  src: './fonts/dm-mono-latin-400-normal.woff2',
  weight: '400',
  variable: '--ks-mono',
  display: 'swap',
  preload: false,
});
