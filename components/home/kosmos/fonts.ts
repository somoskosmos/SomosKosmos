import localFont from 'next/font/local';

// Google Sans Flex (variable, todo el texto) + DM Mono (solo los caracteres decorativos de la grilla oscura).
// Licencia SIL OFL 1.1: fonts/OFL.txt. display 'optional': el texto se pinta enseguida y no salta al cargar.
export const kosmosSans = localFont({
  src: './fonts/google-sans-flex-latin-wght-normal.woff2',
  weight: '100 1000',
  variable: '--ks-sans',
  display: 'optional',
});

export const kosmosMono = localFont({
  src: './fonts/dm-mono-latin-400-normal.woff2',
  weight: '400',
  variable: '--ks-mono',
  display: 'optional',
  preload: false,
});
