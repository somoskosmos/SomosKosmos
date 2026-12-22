import localFont from 'next/font/local';

// Geist y Geist Mono (Vercel, licencia SIL OFL 1.1: fonts/OFL.txt). Provisorias hasta que Coti elija la definitiva.
// display 'optional': la primera visita en una conexión lenta puede quedarse con la de respaldo, pero el texto
// se pinta enseguida y no salta; Geist Mono (detalles chicos) no se precarga.
export const kosmosSans = localFont({
  src: './fonts/Geist-Variable.woff2',
  variable: '--font-geist-sans',
  weight: '100 900',
  display: 'optional',
});

export const kosmosMono = localFont({
  src: './fonts/GeistMono-Variable.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'optional',
  preload: false,
});
