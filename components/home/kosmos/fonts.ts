import localFont from 'next/font/local';

// Barlow Condensed (títulos, en mayúsculas) + DM Mono (todo lo demás). Licencia SIL OFL 1.1: fonts/OFL.txt.
// display 'optional': el texto se pinta enseguida y no salta al cargar la fuente (mejor LCP en mobile).
export const kosmosDisplay = localFont({
  src: [
    { path: './fonts/barlow-condensed-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/barlow-condensed-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--ks-display',
  display: 'optional',
});

export const kosmosMono = localFont({
  src: [
    { path: './fonts/dm-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/dm-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--ks-mono',
  display: 'optional',
});
